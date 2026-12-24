# API quản trị Vựa Trái Cây

Gọi bằng `google.script.run` từ trang Apps Script. Các hàm quản trị nhận một đối tượng có `adminToken` lấy từ `unlockAdmin(pin).token`. Khi phiên hết hạn, mở khóa lại. Không lưu PIN trong mã frontend.

```js
google.script.run
  .withSuccessHandler(report => console.log(report.summary))
  .withFailureHandler(error => console.error(error.message))
  .getReports({adminToken, from: '2026-12-01', to: '2026-12-23'});
```
1. Code.gs – Xử lý nghiệp vụ
Nghiệp vụ
Trách nhiệm
Phân quyền
PIN, phiên quản lý
Kiểm tra dữ liệu
Số lượng, giá, mã, ngày, khách hàng
Nhập hàng
Tạo phiếu, phân loại, kiểm tra hao hụt
Bán hàng
Kiểm tra tồn khả dụng, giá, giảm giá, tạo đơn
Giao hàng
Giữ hàng, xuất kho khi bàn giao, xác nhận trả kho
Thanh toán
Thu, chi, trả nợ, hoàn tiền, kiểm tra hạn mức
Điều chỉnh kho
Kiểm kê, chuyển loại, trả chủ vườn
An toàn dữ liệu
Chống trùng giao dịch, khóa đồng thời, ghi đồng bộ, nhật ký

2. Google Sheets – Lưu trữ và tính toán
Sheet
Dữ liệu tự tính bằng công thức
Phiếu nhập
Thành tiền, đã phân loại, hao hụt, còn chờ
Trái cây
Giá vốn, tồn kho, trạng thái tuổi hàng
Đơn bán
Tổng tiền, đã thanh toán, còn nợ
Lịch sử bán
Lưu chi tiết giá, số lượng, giá vốn tại lúc bán
Khách hàng
Tổng công nợ
Chủ vườn
Tổng công nợ phải trả
Doanh thu
Doanh thu, giá vốn, chi phí, lợi nhuận
Các sheet giao dịch còn lại
Lưu dữ liệu gốc do Code.gs ghi



## Đọc dữ liệu

Bốn hàm đầu nhận `from`, `to` tùy chọn theo YYYY-MM-DD, bao gồm hai ngày biên. Bỏ qua cả hai để lấy toàn bộ dữ liệu trong phạm vi CONFIG.grids.

| Hàm | Bộ lọc thêm | Kết quả |
|---|---|---|
| getReports | — | summary, dailyRevenue, topProducts, topCustomers, expenseGroups, lossGroups |
| getTransactions | type, party, doc, method | transactions, totalIncome, totalExpense, cashIn, cashOut, transferIn, transferOut |
| getExpenses | type | expenses, total |
| getInventoryHistory | lot | losses, adjustments. Bỏ lot để xem cả hao hụt khi phân loại theo dòng nhập |
| getDashboard | thresholds, ví dụ `{kg: 10, quả: 5}` | Doanh thu và số đơn hôm nay, công nợ hiện tại, số đơn theo trạng thái giao, số dòng chờ phân loại, lô tồn thấp, 5 giao dịch bán/trả mới nhất |
| getDebtReport | — | customers, suppliers, orders, overdueCount, overdueAmount và tổng nợ, dư có hai bên |

Tồn thấp mặc định chỉ tính lô còn trên 0 và dưới 10 kg. Ngưỡng truyền theo lần gọi. Đơn quá hạn khi còn nợ sau trả hàng và hạn thanh toán trước hôm nay. Chủ vườn có số dư âm được tính riêng vào supplierCredit.

Báo cáo tính từ chứng từ gốc, theo ngày hoàn tất bán hoặc trả hàng. Biểu đồ chỉ trả ngày phát sinh. Xếp hạng theo doanh thu thuần, tách sản phẩm theo tên và đơn vị. Tổng đơn gồm phí giao hàng, doanh thu sản phẩm chỉ gồm dòng hàng.

Lợi nhuận tạm tính bằng doanh thu trừ giá vốn xuất ròng, chi phí và hao hụt, cộng chênh lệch kho. Giá vốn làm tròn từng dòng, hàng trả chỉ giảm giá vốn khi nhập lại. Doanh thu!D làm tròn từng dòng kể cả số âm. Doanh thu!G bằng âm tổng H và I của Điều chỉnh kho theo ngày, vì cột H trên Doanh thu trừ G. Chi phí đã ghi trong Thanh toán không được trừ thêm lần nữa.

## Cập nhật

- `updateContact({adminToken, kind: 'customer', id, name, phone, address, group, usual, note})`. Dùng `kind: 'supplier'` cho chủ vườn, bỏ group và usual.
- `updateDeliveryInfo({adminToken, order, receiver, phone, address, when, packages, courier, deliveryNote})`. Giờ hẹn dạng YYYY-MM-DDTHH:mm, chuỗi rỗng để bỏ hẹn. Chỉ sửa khi chờ giao hoặc giao thất bại.

Chỉ gửi các trường muốn thay đổi cùng mã định danh và quyền quản trị. Sau khi ghi thành công, gọi lại getSnapshot({adminToken}) để lấy dữ liệu mới.

## Kiểm thử

Chạy `node tests/backend.cjs` ở thư mục dự án. Bộ kiểm thử giả lập dữ liệu và phiên quyền, không ghi lên Google Sheets.

## Đối soát và hoàn tiền

- `getDebtReport` và `getDashboard` tính `customerDebt` và `customerCredit` riêng theo từng đơn gốc sau trả hàng. `customerNet` là hiệu hai số này. Cột F của Khách hàng vẫn là số ròng. Không tự bù trừ giữa các đơn.
- `getDebtReport().credits` liệt kê các đơn còn phải hoàn với `id`, `customer`, `amount`. Dùng `refundCustomer({adminToken, token, order, amount, method, note})`, trong đó order là mã đơn bán gốc. Tạo token mới cho mỗi giao dịch, dùng lại đúng token khi gửi lại cùng giao dịch. Ghi nhận chi thực tế qua Thanh toán, không tự chuyển tiền.
- `auditDatabase({adminToken})` chỉ đọc, trả về `ok`, `capacity`, `count` và tối đa 100 thông báo. Cảnh báo sức chứa hoặc lỗi công thức vẫn cho phép kiểm tra các nhóm quan hệ độc lập. Sai tiêu đề hoặc thiếu sheet có thể chặn mở database. So sánh với mẫu dòng 2 không phát hiện công thức sai giống nhau trên cả cột. Giới hạn dòng vẫn cố định.
- Khi triển khai mã mới, giao dịch mới lưu giá trị tại Hao hụt!E:G và Điều chỉnh kho!G:H. Không kéo công thức đè lên các ô đã ghi. Giá vốn lô còn phụ thuộc Phiếu nhập, tránh sửa trực tiếp giá nhập đã phát sinh giao dịch.
- Chỉ kg cho phép tới ba chữ số thập phân. Các đơn vị khác và số kiện phải nguyên. Nếu giữ hàng vượt tồn, đối soát dữ liệu trước khi tiếp tục bán.

## Kiểm tra trước khi ghi và gửi lại

- Trước khi ghi, backend đối chiếu các nhóm dữ liệu hiện có liên quan đến bảng sắp thay đổi. Sai một chứng từ có thể chặn cả nhóm nghiệp vụ. Chạy `auditDatabase({adminToken})` để xác định dòng cần đối chiếu. Việc kiểm tra đọc thêm dữ liệu dưới khóa ghi. Cần đo thời gian khi có nhiều giao dịch.
- Mã không được trùng khi bỏ khoảng trắng đầu cuối và quy về chữ thường. Khi tham chiếu, dùng đúng mã gốc. Mỗi lần tạo chứng từ sử dụng một token mới. Nếu mất kết nối, gửi lại nguyên yêu cầu với cùng token.
- Khi tạo liên hệ, nhập hàng, phân loại, bán, trả hàng, ghi hao hụt, điều chỉnh kho hoặc chi phí, cột H của Nhật ký thao tác lưu thêm dấu kiểm tra nội dung. Có thể đổi adminToken khi đăng nhập lại. Nếu chứng từ cũ thiếu dấu xác minh hoặc dữ liệu khác lần đầu, backend từ chối gửi lại. Đối chiếu chứng từ trước khi tạo giao dịch khác để tránh ghi hai lần.
- Kiểm tra chạy trong Apps Script. Sửa trực tiếp trên Sheets vẫn có thể làm thay đổi số liệu. Đối chiếu tiền thực tế riêng vì các bảng có thể cùng thiếu một khoản thu hoặc chi.

## Cài hoặc đổi PIN bằng npm run gas:pin

Với tài khoản clasp mặc định của dự án này, chạy `npm run gas:pin` và mở liên kết riêng tư được in ra. Đăng nhập bằng tài khoản chủ sở hữu. Để trống PIN hiện tại khi cài lần đầu.

### Tùy chọn nhập trực tiếp trong terminal với OAuth riêng

1. Chạy `npm run gas:open`. Trong Project Settings, liên kết Apps Script với dự án Google Cloud tiêu chuẩn. Bật Apps Script API và Google Sheets API trong dự án đó.
2. Tạo OAuth client loại Desktop app trong cùng dự án Cloud. Lưu JSON bên ngoài thư mục mã nguồn. Đăng nhập bằng `npm run gas:login -- --creds /duong/dan/client.json --use-project-scopes --include-clasp-scopes`.
3. Kiểm tra các thay đổi trên Google trước khi chạy `npm run gas:push` vì thao tác này ghi đè mã nguồn từ xa.
4. Trong Apps Script, chọn Deploy → New deployment → API Executable. Giữ quyền Only myself (MYSELF) cho cả API và web app. Lệnh dùng bản mã đã lưu mới nhất (devMode) của chủ sở hữu.
5. Chạy `npm run gas:pin`. Nhấn Enter ở PIN hiện tại nếu chưa cài. Nhập PIN mới 6–8 chữ số hai lần. Các ký tự không hiện khi gõ. Thay PIN sẽ đăng xuất mọi phiên Chủ vựa.

Các lần sau chỉ cần bước 5. Nếu nhận lỗi 403, kiểm tra dự án Cloud và quyền OAuth theo [hướng dẫn Google](https://developers.google.com/apps-script/api/how-tos/execute).
