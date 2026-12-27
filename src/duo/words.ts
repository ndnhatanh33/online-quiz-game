// Nội dung các trò hai người. Mỗi dòng một mục, dòng bắt đầu bằng # là chú thích.
export const VE_TXT = `# Vẽ hình đoán chữ. Mỗi dòng: mức | các từ, cách nhau bằng dấu phẩy. Mức 1 dễ, 2 vừa, 3 khó.
1 | con mèo, con chó, con cá, con gà, con vịt, con heo, con bò, con thỏ, con rắn, con voi, con ong, con bướm, con rùa, con ốc, con nhện, con chim, con ếch, con khỉ, con cua, con ngựa
1 | mặt trời, mặt trăng, ngôi sao, đám mây, cầu vồng, ngọn núi, cái cây, bông hoa, chiếc lá, ngọn lửa, giọt nước, bông tuyết, tia chớp, hòn đá, bãi biển
1 | ngôi nhà, cánh cửa, cửa sổ, cái ghế, cái bàn, cái giường, cái đèn, cái chổi, cái thang, cái kéo, cái búa, cây bút, quyển sách, cái ly, cái chén, đôi đũa, cái muỗng, cái nồi, con dao, chìa khoá
1 | xe đạp, xe máy, xe hơi, xe buýt, máy bay, tàu hoả, chiếc thuyền, tên lửa, khinh khí cầu, xe tải
1 | quả táo, quả chuối, quả dưa hấu, quả cam, quả nho, quả dừa, củ cà rốt, quả trứng, cây kem, bánh sinh nhật, ổ bánh mì, ly trà sữa, bát phở, quả ớt, cây nấm
1 | cái nón, cái áo, cái quần, đôi giày, đôi dép, đôi tất, mắt kính, đồng hồ, cái ô, cái túi, bàn tay, bàn chân, con mắt, cái mũi, trái tim, cái răng, nụ cười, quả bóng, con diều, hộp quà
2 | con công, con cá mập, con cá heo, con bạch tuộc, con sứa, con tôm hùm, con hươu cao cổ, con tê giác, con hà mã, con lạc đà, con chuột túi, con chim cánh cụt, con cú mèo, con dơi, con nhím, con sóc, con cáo, con gấu trúc, con cá sấu, con khủng long, con rồng, con kỳ lân, con tắc kè, con chuồn chuồn, con kiến
2 | núi lửa, thác nước, hoang đảo, sa mạc, hang động, cánh rừng, cây xương rồng, cây thông, hoa hướng dương, hoa sen, cây tre, ruộng bậc thang, cơn lốc xoáy, trái đất, người tuyết
2 | tủ lạnh, máy giặt, quạt máy, máy lạnh, nồi cơm điện, lò vi sóng, bàn ủi, máy hút bụi, máy ảnh, tai nghe, bàn phím, con chuột máy tính, máy in, điện thoại, cái loa, đèn pin, bóng đèn, ổ khoá, kính lúp, kính thiên văn
2 | bệnh viện, trường học, nhà thờ, ngôi chùa, siêu thị, sân vận động, cây cầu, ngọn hải đăng, lâu đài, cối xay gió, công viên nước, sân bay, bến xe, rạp chiếu phim, vòng đu quay
2 | bánh chưng, bánh xèo, gỏi cuốn, hộp sữa, lon nước ngọt, bắp rang bơ, xiên thịt nướng, tô mì tôm, ly cà phê, nồi lẩu, bánh pizza, hamburger, khoai tây chiên, quả sầu riêng, quả thanh long
2 | bác sĩ, đầu bếp, cảnh sát, lính cứu hoả, phi công, ca sĩ, hoạ sĩ, nông dân, thợ xây, cô giáo, ngư dân, phi hành gia, siêu nhân, cô dâu, ông già Noel, cướp biển, phù thuỷ, công chúa, ninja, chú hề
2 | đàn guitar, đàn piano, cây sáo, cái trống, micro, bóng rổ, cầu lông, cờ vua, ván trượt, câu cá, bơi lội, cắm trại, leo núi, nhảy dây, đấm bốc
2 | áo dài, nón lá, đôi găng tay, khăn quàng cổ, ba lô, vali, ví tiền, vương miện, chiếc nhẫn, son môi, đèn lồng, bao lì xì, pháo hoa, chậu mai, múa lân
3 | mắc mưa, kẹt xe, hết pin, mất điện, ngủ gật, đau răng, thất tình, tỏ tình, cầu hôn, đám cưới, trễ giờ, đi chợ, rửa chén, phơi đồ, nấu ăn, tập yoga, tự sướng, mua hàng online, làm việc nhóm, họp online
3 | say xe, say sóng, sợ ma, mộng du, giảm cân, xếp hàng, trốn tìm, kéo co, bịt mắt bắt dê, thả diều, cưỡi ngựa, lặn biển, nhảy dù, trượt tuyết, lướt sóng, đi bộ trên dây, đua xe, chụp ảnh cưới, hát karaoke, xem bói
3 | nước mắt cá sấu, ếch ngồi đáy giếng, nước đổ đầu vịt, gà mái đẻ trứng, mèo đuổi chuột, thỏ và rùa, cá chép hoá rồng, đàn gảy tai trâu, một mũi tên trúng hai đích, mò kim đáy bể, chó chê mèo lắm lông, trâu chậm uống nước đục, kiến tha lâu cũng đầy tổ, gà trống nuôi con, thả thính
3 | Vịnh Hạ Long, Chợ Bến Thành, Cầu Vàng, Hồ Gươm, Phố cổ Hội An, Tháp Eiffel, Kim tự tháp, Tượng Nữ thần Tự do, Tháp nghiêng Pisa, Vạn lý trường thành, chợ nổi, Núi Phú Sĩ, đồng bằng, xích đạo, cổng Tam quan
3 | bóng đá phạt đền, thẻ đỏ, wifi, mật khẩu, mã QR, robot, trí tuệ nhân tạo, trò chơi điện tử, kính thực tế ảo, sạc dự phòng, tin nhắn, cuộc gọi nhỡ, livestream, camera an ninh, thang máy
3 | Tấm Cám, Thánh Gióng, Sơn Tinh Thuỷ Tinh, Thạch Sanh, chú Cuội cung trăng, Bạch Tuyết, Người Nhện, Doraemon, Lọ Lem, cây khế, nàng tiên cá, Aladdin và cây đèn thần, cô bé quàng khăn đỏ, Tôn Ngộ Không, Pikachu`;
export const HIEU_TXT = `# Hiểu nhau cỡ nào. Mỗi dòng: câu hỏi về {t} | lựa chọn 1 | 2 | 3 | 4. {t} là tên người đang trả lời về mình.
# Ăn uống
{t} chọn uống gì khi đi cà phê? | Cà phê | Trà sữa | Nước ép | Trà đá
Bữa nào {t} hay bỏ nhất? | Sáng | Trưa | Tối | Không bỏ bữa nào
{t} ăn cay cỡ nào? | Không ăn được | Chút chút | Cay vừa | Càng cay càng thích
Món sáng {t} chọn ngay? | Phở | Bánh mì | Bún bò | Xôi
Đi ăn lẩu, {t} canh món gì trước? | Thịt bò | Hải sản | Rau và nấm | Mì, bún
{t} xử lý miếng cuối cùng trên đĩa thế nào? | Ăn luôn | Nhường | Oẳn tù tì | Giả vờ không thấy
Vị kem {t} thích nhất? | Sô cô la | Vani | Trái cây | Trà xanh
Khuya đói bụng, {t} làm gì? | Nấu mì | Đặt đồ ăn | Ăn vặt có sẵn | Ráng ngủ
{t} thấy sầu riêng thế nào? | Mê | Ăn được | Không thích | Chạy xa
Topping {t} luôn gọi thêm? | Trân châu | Thạch | Kem cheese | Không thêm gì
{t} thích trái cây nào nhất trong bốn loại này? | Xoài | Dưa hấu | Dâu | Bưởi
Đi ăn tiệm, ai chọn món thì {t} thấy vui? | Tự mình chọn | Người đi cùng chọn | Chủ quán gợi ý | Gọi món quen
{t} nấu ăn cỡ nào? | Chuyên nghiệp | Tạm ổn | Chỉ biết nấu mì | Chỉ biết ăn
{t} thích phần nào của con gà? | Đùi | Cánh | Ức | Da
Đồ ngọt với {t} là gì? | Không thể thiếu | Lâu lâu ăn | Ít khi | Không thích
{t} chấm trái cây với gì? | Muối ớt | Muối tôm | Không chấm | Mắm đường
Hủ tiếu, phở, bún, mì, {t} chọn gì? | Hủ tiếu | Phở | Bún | Mì
{t} ăn hành không? | Càng nhiều càng ngon | Có cũng được | Vớt ra | Dặn quán bỏ
{t} thích đi ăn kiểu nào? | Quán vỉa hè | Nhà hàng | Buffet | Nấu ở nhà
Lúc buồn {t} ăn gì? | Đồ ngọt | Đồ cay | Đồ chiên | Không ăn nổi
# Thói quen
{t} dậy kiểu nào? | Báo thức một lần là dậy | Báo lại năm lần | Tự tỉnh | Có người gọi mới dậy
{t} đi ngủ lúc nào? | Trước 10 giờ | 10 đến 12 giờ | 12 đến 2 giờ | Sau 2 giờ
Cuối tuần lý tưởng của {t}? | Ngủ nướng | Đi chơi | Xem phim | Dọn nhà
Mở điện thoại, {t} vào app nào trước? | Facebook | TikTok | Zalo | YouTube
Bàn làm việc của {t} trông thế nào? | Gọn gàng | Hơi bừa | Bãi chiến trường | Trống trơn
Hẹn 7 giờ thì {t} tới lúc mấy giờ? | Trước 7 giờ | Đúng 7 giờ | Trễ chút | Lúc đó mới đi tắm
{t} trả lời tin nhắn kiểu nào? | Trả lời liền | Rảnh mới trả lời | Đọc rồi quên | Thả tim cho xong
{t} hát ở đâu nhiều nhất? | Phòng tắm | Quán karaoke | Trên xe | Không hát
Trời mưa {t} thích làm gì? | Ngủ | Ăn đồ nóng | Nghe nhạc | Đi tắm mưa
{t} chi tiền dễ nhất cho cái gì? | Đồ ăn | Quần áo | Đồ công nghệ | Du lịch
Pin điện thoại còn bao nhiêu thì {t} lo? | 50% | 20% | 5% | Tắt máy mới sạc
{t} giữ đồ cũ kiểu nào? | Giữ hết | Giữ món kỷ niệm | Cho người khác | Vứt liền
Lúc rảnh năm phút, {t} làm gì? | Lướt điện thoại | Nhắm mắt nghỉ | Tám chuyện | Dọn dẹp
{t} mua sắm kiểu nào? | Lên danh sách | Thích là mua | Canh giảm giá | Hiếm khi mua
{t} thích tắm nước gì? | Nóng | Ấm | Mát | Lạnh ngắt
{t} gấp chăn sau khi dậy không? | Ngày nào cũng gấp | Khi có khách | Hiếm khi | Chăn để vậy cho ấm
{t} hay để quên thứ gì? | Chìa khoá | Điện thoại | Ví | Không quên gì
Trước khi ngủ {t} làm gì? | Lướt điện thoại | Đọc sách | Nghe nhạc | Đặt lưng là ngủ
{t} chụp hình đồ ăn không? | Luôn luôn | Món đẹp mới chụp | Hiếm khi | Ăn trước đã
{t} mang gì khi ra khỏi nhà mà không bao giờ quên? | Điện thoại | Áo khoác | Nước uống | Son hoặc khẩu trang
# Tính cách
Lúc giận {t} thế nào? | Im lặng | Nói thẳng | Khóc | Ngủ một giấc là quên
Người lạ gặp {t} sẽ thấy sao? | Ít nói | Thân thiện | Hài hước | Hơi khó gần
{t} quyết định bằng gì? | Cảm xúc | Lý trí | Hỏi ý bạn bè | Tung đồng xu
Gặp gián {t} làm gì? | Đập luôn | Hét lên | Gọi cứu viện | Bỏ nhà cho nó
{t} sợ gì nhất? | Ma | Độ cao | Côn trùng | Hết tiền
{t} dễ khóc khi nào? | Xem phim | Bị hiểu lầm | Chia tay bạn bè | Hầu như không khóc
Bạn thân buồn thì {t} làm gì? | Ngồi nghe | Rủ đi ăn | Kể chuyện cười | Đưa lời khuyên
{t} là người thế nào trong nhóm bạn? | Lên kế hoạch | Pha trò | Lắng nghe | Người tới trễ
Được khen thì {t} phản ứng sao? | Ngại | Cảm ơn liền | Khen ngược lại | Biết mà
{t} thích được an ủi bằng cách nào? | Lời nói | Cái ôm | Đồ ăn | Để yên một mình
Thua game, {t} làm gì? | Chơi lại liền | Đổ tại mạng | Cười trừ | Nghỉ luôn
{t} giữ bí mật cỡ nào? | Chôn luôn | Kể một người thôi | Lỡ miệng | Đừng kể cho {t}
Thứ {t} ghét nhất? | Nói dối | Trễ hẹn | Ồn ào | Bừa bộn
{t} tự nhận mình là kiểu nào? | Hướng nội | Hướng ngoại | Tuỳ hôm | Tuỳ người
{t} thích bất ngờ không? | Rất thích | Bất ngờ nhỏ thôi | Muốn biết trước | Không thích
Khi có tin vui {t} báo ai trước? | Gia đình | Bạn thân | Người yêu | Đăng mạng xã hội
{t} kiên nhẫn cỡ nào khi xếp hàng? | Đợi thoải mái | Mười phút thôi | Than liên tục | Bỏ về
{t} xin lỗi kiểu nào? | Nói thẳng | Nhắn tin | Mua đồ ăn | Làm như chưa có gì
Khi áp lực {t} làm gì? | Làm cho xong | Đi chơi trước | Ngủ | Than với bạn
{t} tin bói toán không? | Tin | Tin điều tốt thôi | Xem cho vui | Không tin
# Sở thích
{t} thích xem phim gì? | Hài | Kinh dị | Tình cảm | Hành động
{t} nghe nhạc gì nhiều nhất? | Nhạc Việt | Nhạc Hàn | Nhạc Âu Mỹ | Nhạc nào cũng nghe
{t} chọn nuôi con gì? | Chó | Mèo | Cá | Không nuôi
Màu {t} mặc nhiều nhất? | Đen | Trắng | Xanh | Màu nổi
{t} thích mùa nào? | Xuân | Hạ | Thu | Đông
{t} chọn đi đâu? | Biển | Núi | Thành phố lớn | Ở nhà
Trò chơi {t} thích nhất? | Đố vui | Phiêu lưu | Bắn súng, đua xe | Xếp hình
{t} thích buổi nào trong ngày? | Sáng sớm | Trưa | Chiều | Đêm khuya
Môn {t} thích hồi đi học? | Toán, lý, hoá | Văn, sử, địa | Ngoại ngữ | Giờ ra chơi
{t} chơi thể thao gì? | Cầu lông | Bơi | Chạy bộ | Lướt điện thoại
Có một ngày ở nhà một mình, {t} làm gì? | Xem phim cả ngày | Nấu ăn | Ngủ | Rủ bạn tới
{t} thích quà gì? | Đồ tự làm | Đồ dùng được | Đồ ăn | Tiền mặt
{t} thích hoa gì? | Hồng | Hướng dương | Tulip | Bông cải
Phong cách ăn mặc của {t}? | Đơn giản | Dễ thương | Cá tính | Thoải mái là được
{t} thích đọc gì? | Truyện tranh | Tiểu thuyết | Tin tức | Chú thích ảnh
{t} hát karaoke bài kiểu gì? | Bolero | Nhạc trẻ | Nhạc tiếng Anh | Chỉ ngồi vỗ tay
{t} thích đi chơi với mấy người? | Một mình | Hai người | Nhóm nhỏ | Càng đông càng vui
{t} thích kiểu ảnh nào? | Tự sướng | Chụp cảnh | Chụp đồ ăn | Chụp lén bạn bè
{t} chọn siêu năng lực nào? | Bay | Tàng hình | Dịch chuyển tức thời | Đọc suy nghĩ
{t} thích xem gì trên mạng? | Đồ ăn | Thú cưng | Hài | Chuyện thiên hạ
# Du lịch
Đi du lịch {t} soạn đồ lúc nào? | Trước một tuần | Trước một ngày | Sáng đi mới soạn | Có người soạn giùm
Vali của {t} thế nào? | Gọn nhẹ | Vừa đủ | Đem cả tủ đồ | Quên nửa số đồ
Trên xe đường dài {t} làm gì? | Ngủ | Ngắm cảnh | Nghe nhạc | Ăn vặt
{t} thích đi kiểu nào? | Lịch trình kín | Đi tới đâu hay tới đó | Nghỉ dưỡng | Săn đồ ăn
Điểm nào {t} muốn tới nhất? | Nhật Bản | Hàn Quốc | Châu Âu | Đi hết Việt Nam
Lên máy bay {t} chọn ghế nào? | Cửa sổ | Lối đi | Ghế giữa | Ghế nào cũng được
Đi biển {t} làm gì trước? | Nhảy xuống nước | Chụp hình | Ăn hải sản | Nằm bóng mát
Ở khách sạn {t} thích nhất gì? | Buffet sáng | Hồ bơi | Giường êm | Cảnh đẹp
Lạc đường thì {t} làm gì? | Mở bản đồ | Hỏi người ta | Đi đại | Hoảng
{t} mua quà gì khi đi chơi về? | Đồ ăn | Đồ lưu niệm | Chỉ có ảnh | Quên mua
{t} chọn Đà Lạt, Phú Quốc, Hội An hay Sa Pa? | Đà Lạt | Phú Quốc | Hội An | Sa Pa
Leo núi thì {t} ở đâu? | Dẫn đầu | Đi giữa | Đi cuối | Ngồi dưới chờ
{t} say xe không? | Không bao giờ | Đường đèo mới say | Dễ say | Nghe mùi xe là say
Đi chơi xa {t} nhớ gì nhất? | Cái giường | Đồ ăn nhà | Thú cưng | Không nhớ gì
Ngân sách đi chơi, {t} dồn vào đâu? | Ăn uống | Chỗ ở | Vui chơi | Mua sắm
# Nếu mà
Trúng số một tỷ, {t} làm gì đầu tiên? | Gửi tiết kiệm | Đi du lịch | Mua sắm | Giấu kín
Nếu ra đảo hoang, {t} đem gì? | Dao | Bật lửa | Điện thoại hết pin | Đồ ăn vặt
Được gặp mình lúc mười tuổi, {t} nói gì? | Học ngoại ngữ đi | Chơi nhiều vào | Đừng lo gì hết | Mua vàng đi
Nếu thành con vật, {t} muốn làm con gì? | Mèo | Chim | Cá heo | Gấu trúc
{t} muốn đi về thời nào? | Thời xưa | Tuổi thơ | Tương lai | Hiện tại là đẹp rồi
Chỉ được ăn một món cả đời, {t} chọn? | Cơm | Mì | Bánh mì | Đồ chiên
Gặp ma {t} làm gì? | Chạy | Đứng hình | Bắt chuyện | Quay clip
Nhặt được cái ví, {t} làm gì? | Tìm chủ trả | Đưa công an | Đăng tìm chủ | Đứng chờ tại chỗ
Có một ngày tàng hình, {t} làm gì? | Đi máy bay miễn phí | Hù bạn bè | Nghe lén | Ngủ cho yên
Mất mạng một tuần, {t} sống sao? | Ổn | Buồn chút | Đi tìm wifi | Không sống nổi
Nếu mở quán, {t} mở quán gì? | Cà phê | Đồ ăn | Tiệm sách | Tiệm hoa
Nếu nổi tiếng, {t} nổi vì gì? | Hát | Diễn hài | Nấu ăn | Lỡ dại một lần
Xe hư giữa đường, {t} làm gì? | Tự sửa | Gọi bạn | Dẫn bộ | Ngồi khóc
Được nghỉ một tháng, {t} làm gì? | Đi xa | Học cái mới | Về quê | Ngủ bù
Bị kẹt thang máy, {t} làm gì? | Bấm chuông | Gọi điện | Chụp hình đăng | Hoảng loạn
Nhà có khách bất ngờ, {t} làm gì? | Đón vui vẻ | Dọn cấp tốc | Tắt đèn trốn | Nhờ người khác tiếp
Nếu đổi nghề, {t} chọn gì? | Hướng dẫn viên | Đầu bếp | Nghệ sĩ | Ở nhà
Chỉ giữ một app, {t} giữ app nào? | Nhắn tin | Xem video | Bản đồ | Ngân hàng
Tỉnh dậy ở năm 2100, {t} hỏi gì trước? | Mấy giờ rồi | Có gì ăn không | Wifi mật khẩu gì | Ai đưa tôi tới đây
Được một điều ước, {t} ước gì? | Sức khoẻ | Tiền | Tình yêu | Thêm ba điều ước
# Tuổi thơ
Hồi nhỏ {t} là đứa thế nào? | Ngoan | Quậy | Nhút nhát | Mít ướt
Hồi nhỏ {t} mê trò gì? | Trốn tìm | Bắn bi, nhảy dây | Trò chơi điện tử | Đồ hàng
Hồi nhỏ {t} sợ ai nhất? | Ba | Mẹ | Thầy cô | Ông kẹ
Hồi nhỏ {t} muốn làm gì? | Bác sĩ | Cô giáo, thầy giáo | Ca sĩ | Siêu nhân
{t} bị la vì gì nhiều nhất? | Ham chơi | Học hành | Làm bể đồ | Lười ăn
Đi học {t} ngồi đâu? | Bàn đầu | Bàn giữa | Bàn cuối | Đổi chỗ liên tục
Tiền ăn sáng {t} dùng làm gì? | Ăn sáng | Mua đồ chơi | Để dành | Mua truyện
Phim hoạt hình {t} mê? | Doraemon | Tom và Jerry | Conan | Thuỷ thủ Mặt Trăng
Nghỉ hè hồi nhỏ {t} làm gì? | Về quê | Học thêm | Chơi cả ngày | Phụ ba mẹ
Kiểm tra bài cũ, {t} làm gì? | Xung phong | Cúi đầu | Giả đau bụng | Thuộc rồi nên bình thản
Món quà vặt trước cổng trường {t} thích? | Bánh tráng | Kẹo kéo | Cá viên | Nước đá xi rô
Tết hồi nhỏ {t} thích gì nhất? | Lì xì | Đồ mới | Được nghỉ học | Bánh mứt
{t} học bơi lúc nào? | Từ nhỏ | Lớn mới học | Đang học | Chưa biết bơi
{t} từng trốn học chưa? | Chưa bao giờ | Một lần | Vài lần | Không đếm nổi
Hồi nhỏ {t} giấu gì trong cặp? | Truyện tranh | Đồ ăn | Đồ chơi | Bài kiểm tra điểm thấp
# Công việc và công nghệ
Sáng thứ hai {t} thấy sao? | Đầy năng lượng | Bình thường | Buồn ngủ | Muốn nghỉ việc
Họp online {t} làm gì? | Nghe kỹ | Tắt camera | Làm việc khác | Quên tắt mic
{t} làm việc hiệu quả lúc nào? | Sáng | Chiều | Tối | Sát hạn chót
Máy tính bị đơ, {t} làm gì? | Khởi động lại | Tìm trên mạng | Gọi IT | Vỗ vỗ cái máy
{t} đặt mật khẩu kiểu nào? | Dài và khó | Ngày sinh | Một mật khẩu cho tất cả | Quên hoài
Màn hình điện thoại của {t} có gì? | Ảnh người thân | Ảnh thú cưng | Phong cảnh | Hình mặc định
{t} dùng AI để làm gì? | Làm việc | Hỏi linh tinh | Làm ảnh | Ít dùng
Số tin chưa đọc của {t}? | Không có cái nào | Dưới mười | Vài chục | Hàng trăm
{t} nghe cuộc gọi số lạ không? | Nghe | Để reo rồi tìm số | Tắt máy | Chặn luôn
Nhạc chuông của {t}? | Mặc định | Bài hát | Chỉ rung | Luôn im lặng
{t} mua đồ online xong thì sao? | Theo dõi từng chặng | Đợi giao | Quên là đã mua | Trả hàng
{t} chụp màn hình để làm gì? | Lưu thông tin | Gửi bạn bè tám chuyện | Lưu mua sắm | Bấm nhầm
Làm việc nhóm {t} giữ vai nào? | Trưởng nhóm | Làm nội dung | Thuyết trình | Cổ vũ
{t} nghỉ trưa thế nào? | Ngủ | Ăn rồi tám | Làm việc tiếp | Lướt mạng
Tin nhắn thoại với {t} là gì? | Hay gửi | Chỉ nghe | Tua nhanh | Ghét
# Tình cảm
{t} thể hiện tình cảm bằng gì? | Lời nói | Hành động | Quà tặng | Dành thời gian
Buổi hẹn {t} thích? | Ăn tối | Xem phim | Đi dạo | Ở nhà chơi game
Điều {t} để ý trước ở người khác? | Nụ cười | Giọng nói | Cách ăn mặc | Cách cư xử
{t} nhớ ngày kỷ niệm không? | Nhớ hết | Nhờ điện thoại nhắc | Hay quên | Kỷ niệm gì?
{t} ghen cỡ nào? | Không ghen | Chút chút | Ghen ngầm | Ghen ra mặt
Khi nhớ ai đó {t} làm gì? | Nhắn liền | Đăng story | Xem ảnh cũ | Đợi người ta nhắn
{t} thích được gọi thế nào? | Tên | Biệt danh | Anh, chị, em | Gọi sao cũng được
{t} nói lời yêu kiểu nào? | Nói thẳng | Nói vòng vo | Viết ra | Để người ta tự hiểu
Cãi nhau xong ai làm lành trước? | {t} | Người kia | Ai sai người đó | Đồ ăn làm lành
{t} thích nhận tin nhắn nào nhất? | Ngủ ngon nhé | Ăn chưa | Đi chơi không | Lương về rồi
# Vui vui
{t} ngủ kiểu gì? | Nằm ngửa | Nằm nghiêng | Nằm sấp | Xoay như chong chóng
{t} có ngáy không? | Không | Lúc mệt mới ngáy | Có | Không biết, ngủ rồi mà
Cười to nhất là lúc {t} làm gì? | Xem clip | Nghe bạn kể | Tự mình nghĩ | Thấy người ta té
Tài lẻ của {t}? | Hát | Nhái giọng | Vẽ | Ăn nhanh
{t} đi thi hoa hậu sẽ thắng phần nào? | Ứng xử | Tài năng | Trang phục | Ăn khuya
Nhảy múa thì {t} thế nào? | Dẻo | Nhún chân | Như robot | Trốn vào góc
Chụp ảnh tập thể {t} đứng đâu? | Ở giữa | Ở rìa | Đứng sau | Là người chụp
{t} lười bao nhiêu phần trăm? | 10% | 40% | 70% | 100%
{t} giỏi nói dối không? | Rất giỏi | Bị cười lộ | Đỏ mặt | Không nói dối
Nếu {t} là món ăn thì là gì? | Lẩu cay | Chè ngọt | Cơm nhà | Bánh mì
{t} nói chuyện với đồ vật không? | Hay lắm | Khi giận | Chỉ với thú cưng | Không
Bài hát kẹt trong đầu {t} thường là? | Nhạc quảng cáo | Nhạc trẻ | Nhạc thiếu nhi | Bài vừa nghe
{t} hay nói câu nào? | Từ từ | Đói quá | Buồn ngủ quá | Sao cũng được
Khi soi gương {t} nghĩ gì? | Đẹp quá | Cũng được | Phải giảm cân | Trễ giờ rồi
{t} chọn con số may mắn nào? | 6 | 8 | 9 | Số khác
{t} vượt mức nào khi buffet? | Ăn vừa đủ | Ăn cho đáng tiền | Ăn không thở nổi | Chỉ ăn tráng miệng
Đi siêu thị mua một món, {t} đem về? | Đúng một món | Thêm vài món | Cả xe đồ | Quên đúng món cần
Gặp người quen giữa đường, {t} làm gì? | Chào to | Gật đầu | Giả vờ nghe điện thoại | Không nhận ra
{t} đang nói dở mà bị ngắt lời thì sao? | Nói tiếp | Dừng luôn | Giận | Quên mình định nói gì
{t} hay thắng oẳn tù tì bằng gì? | Búa | Kéo | Bao | Toàn thua
Chơi trò này xong {t} muốn gì? | Chơi lại | Đi ăn | Đi ngủ | Đòi phạt người thua
Việc nhà {t} ghét nhất? | Rửa chén | Lau nhà | Gấp đồ | Giặt đồ
Việc nhà {t} chịu làm? | Nấu ăn | Đi chợ | Đổ rác | Tưới cây
{t} xem đồng hồ báo 3 giờ sáng thì làm gì? | Ngủ tiếp | Lướt điện thoại | Kiếm đồ ăn | Còn chưa ngủ
Trong phim kinh dị {t} là ai? | Người sống sót | Người chết đầu tiên | Con ma | Người bật đèn bỏ chạy
# Thêm
{t} thích trời kiểu nào? | Nắng | Mát, nhiều mây | Mưa | Lạnh
{t} ngồi xe máy thích ngồi đâu? | Lái | Ngồi sau | Thích đi xe hơi hơn | Thích đi bộ
{t} uống trà sữa bao nhiêu đường? | 100% | 70% | 30% | Không đường
{t} đọc hướng dẫn sử dụng không? | Đọc hết | Đọc lướt | Hư mới đọc | Vứt luôn
{t} thích ngồi chỗ nào trong quán? | Góc khuất | Gần cửa sổ | Ngoài trời | Gần ổ điện
{t} khóc vì phim hoạt hình chưa? | Nhiều lần | Một lần | Suýt khóc | Chưa bao giờ
Có tiếng động lạ ban đêm, {t} làm gì? | Đi kiểm tra | Trùm chăn | Gọi người khác | Ngủ tiếp
{t} trả giá khi đi chợ không? | Trả giá giỏi | Trả chút chút | Ngại trả | Đưa bao nhiêu trả bấy nhiêu
{t} thích xem phim ở đâu? | Rạp | Tivi ở nhà | Laptop | Điện thoại trên giường
Bánh sinh nhật {t} thích vị gì? | Kem tươi | Sô cô la | Trái cây | Bông lan trứng muối
{t} giữ thăng bằng tiền bạc thế nào? | Ghi sổ từng khoản | Ước chừng | Cuối tháng mới biết | Không dám xem
{t} thích thời tiết Đà Lạt hay Nha Trang? | Đà Lạt | Nha Trang | Cả hai | Ở nhà máy lạnh
{t} thử đồ ăn lạ không? | Thử liền | Người khác thử trước | Tuỳ món | Không bao giờ
{t} có tin duyên số không? | Có | Có chút | Không | Đang chờ xem
{t} chọn ngồi hàng ghế nào ở rạp? | Đầu | Giữa | Cuối | Sát lối đi
Đang ăn kiêng mà được mời bánh, {t} làm gì? | Từ chối | Ăn một miếng | Ăn hết, mai kiêng tiếp | Có kiêng bao giờ đâu
{t} giỏi việc nào nhất? | Sửa đồ | Nấu ăn | Nói chuyện | Tìm đồ thất lạc
{t} bị chụp hình xấu thì sao? | Bắt xoá | Xin làm ảnh đại diện | Mặc kệ | Trả thù bằng ảnh khác
{t} thích nhận lời khen nào nhất? | Dễ thương | Thông minh | Hài hước | Giỏi việc
{t} chơi game kiểu nào? | Tính toán kỹ | Lao vào luôn | Đi theo bạn | Chơi vui là chính`;
export const CAM_TXT = `# Cấm từ. Mỗi dòng: từ cần đoán | năm từ không được nói. Viết gọn để người tả nhìn nhanh.
bánh mì | thịt | ổ | kẹp | giòn | Pháp
phở | bò | bánh | nước lèo | Hà Nội | bún
cà phê | uống | đen | sữa | tỉnh | sáng
trà sữa | trân châu | uống | Đài Loan | ly | ngọt
bánh chưng | Tết | vuông | nếp | lá dong | Lang Liêu
sầu riêng | mùi | gai | trái cây | thơm | miền Tây
nước mắm | chấm | cá | mặn | Phú Quốc | cơm
mì gói | tôm | nước sôi | ăn liền | Hảo Hảo | tô
bún bò Huế | cay | sả | miền Trung | giò | sợi
gỏi cuốn | tôm | bánh tráng | chấm | sống | cuốn
kem | lạnh | tan | que | ngọt | ốc quế
lẩu | nồi | nhúng | nóng | nhóm | rau
trứng | gà | luộc | chiên | vỏ | lòng đỏ
ớt | cay | đỏ | tương | trái | hít hà
muối | mặn | biển | trắng | nêm | tiêu
bắp rang bơ | phim | nổ | rạp | hạt | giòn
dưa hấu | đỏ | hạt | xanh | mùa hè | nước
bia | uống | say | dô | lon | cồn
đũa | gắp | đôi | tre | ăn | chén
tủ lạnh | đá | đồ ăn | mở | mát | ngăn
máy lạnh | nóng | điều hoà | phòng | bật | remote
quạt | gió | mát | cánh | quay | nóng
điện thoại | gọi | số | màn hình | iPhone | nhắn
tivi | xem | kênh | màn hình | remote | phim
máy tính | gõ | màn hình | chuột | laptop | làm việc
wifi | mạng | mật khẩu | bắt | sóng | internet
mật khẩu | đăng nhập | quên | bí mật | tài khoản | số
sạc | pin | điện | dây | cắm | hết
tai nghe | nhạc | nghe | bluetooth | đeo | âm thanh
máy ảnh | chụp | hình | ống kính | phim | nháy
đồng hồ | giờ | kim | đeo | phút | thời gian
gương | soi | mặt | phản chiếu | kính | đẹp
chìa khoá | mở | cửa | ổ | mất | xe
cái ô | mưa | dù | che | ướt | cầm
cái chổi | quét | nhà | rác | phù thuỷ | bụi
cái gối | ngủ | đầu | mềm | giường | ôm
cái giường | ngủ | nằm | nệm | phòng | gối
thang máy | tầng | bấm | lên | cao ốc | kẹt
cầu thang | bậc | leo | tầng | lên | xuống
bàn ủi | quần áo | phẳng | nóng | là | nhăn
bàn chải | đánh răng | kem | miệng | sáng | lông
xà phòng | rửa | tay | bọt | tắm | thơm
khăn giấy | lau | trắng | mềm | miệng | rút
kính mát | nắng | mắt | đeo | đen | biển
khẩu trang | mặt | đeo | bụi | dịch | mũi
mũ bảo hiểm | đầu | xe máy | đội | phạt | an toàn
ba lô | đeo | lưng | đi học | đựng | túi
vali | du lịch | kéo | đồ | sân bay | hành lý
hộ chiếu | nước ngoài | xuất cảnh | sổ | visa | sân bay
bản đồ | đường | Google | chỉ | vị trí | lạc
vé số | trúng | tiền | mua | dò | dãy số
ngân hàng | tiền | gửi | thẻ | ATM | vay
lương | tháng | tiền | công ty | trả | nhận
sếp | công ty | la | cấp trên | lương | nhân viên
đồng nghiệp | công ty | làm | chung | văn phòng | người
họp | công ty | phòng | bàn | online | nói
phỏng vấn | việc | hỏi | xin | công ty | câu
thất nghiệp | việc | làm | nghỉ | tiền | công ty
hạn chót | nộp | trễ | deadline | ngày | xong
nghỉ phép | công ty | ngày | xin | đi chơi | sếp
cô giáo | dạy | trường | học sinh | lớp | bảng
bác sĩ | bệnh | khám | thuốc | áo trắng | bệnh viện
cảnh sát | bắt | trộm | súng | giao thông | công an
lính cứu hoả | lửa | cháy | nước | xe đỏ | 114
đầu bếp | nấu | ăn | nhà hàng | nón | món
ca sĩ | hát | sân khấu | nhạc | micro | nổi tiếng
phi công | máy bay | lái | bay | cơ trưởng | trời
thợ cắt tóc | kéo | tiệm | đầu | salon | cạo
nông dân | ruộng | lúa | trâu | cày | quê
hướng dẫn viên | du lịch | đoàn | cờ | khách | tour
shipper | giao | hàng | xe máy | gọi | tiền
thám tử | Conan | vụ án | điều tra | Sherlock | theo dõi
cướp biển | tàu | kho báu | một mắt | Jack | cờ
siêu nhân | bay | áo choàng | mạnh | cứu | đỏ
phù thuỷ | chổi | bay | phép | nón | Harry Potter
ma cà rồng | máu | hút | răng | dơi | đêm
xác ướp | Ai Cập | băng | vải | kim tự tháp | chết
người ngoài hành tinh | UFO | đĩa bay | xanh | vũ trụ | Trái Đất
ông già Noel | quà | tuần lộc | râu | đỏ | giáng sinh
chú Cuội | trăng | cây đa | nói dối | chị Hằng | trung thu
Thánh Gióng | ngựa sắt | giặc Ân | tre | lớn | roi
Tấm Cám | dép | mẹ kế | thị | cá bống | vua
Doraemon | mèo | Nobita | túi | bảo bối | xanh
con mèo | meo | chuột | bốn chân | ria | cưng
con chó | sủa | giữ nhà | gâu | xương | trung thành
con voi | vòi | to | ngà | tai | Tây Nguyên
con khỉ | chuối | leo | cây | Tôn Ngộ Không | đuôi
con muỗi | chích | máu | vo ve | ngứa | nhang
con gián | bay | sợ | râu | đập | nâu
con kiến | nhỏ | đường | tha | hàng | cắn
con ong | mật | chích | hoa | vàng | tổ
con bướm | hoa | cánh | sâu | bay | nhộng
con rùa | chậm | mai | thỏ | nước | sống lâu
con cá sấu | nước | răng | da | túi xách | nước mắt
chim cánh cụt | lạnh | Nam Cực | bay | đen trắng | băng
gấu trúc | tre | Trung Quốc | đen trắng | mập | dễ thương
con rồng | lửa | bay | râu | truyền thuyết | mười hai con giáp
khủng long | tuyệt chủng | to | xưa | công viên | xương
con cua | càng | ngang | tám | bể | riêu
bạch tuộc | tám | chân | biển | mực | xúc tu
cá mập | biển | răng | cắn | vây | máu
mặt trời | nóng | sáng | mọc | nắng | vàng
mặt trăng | đêm | tròn | trung thu | sáng | hằng
cầu vồng | mưa | bảy màu | trời | nắng | sắc
núi lửa | phun | nóng | dung nham | trào | nổ
sa mạc | cát | nóng | lạc đà | nước | khô
thác nước | đổ | cao | núi | chảy | Bản Giốc
bão | gió | mưa | số | miền Trung | lớn
động đất | rung | nhà | Nhật Bản | sập | richter
tuyết | lạnh | trắng | Sa Pa | rơi | mùa đông
biển | nước | mặn | cát | tắm | sóng
Đà Lạt | lạnh | hoa | sương | Lâm Đồng | thông
Phú Quốc | đảo | biển | nước mắm | Kiên Giang | máy bay
Hội An | đèn lồng | phố cổ | Quảng Nam | cao lầu | Đà Nẵng
Vịnh Hạ Long | đảo | Quảng Ninh | thuyền | đá | hang
Sa Pa | Lào Cai | Fansipan | lạnh | ruộng | sương
Hồ Gươm | Hà Nội | rùa | Lê Lợi | tháp | kiếm
Chợ Bến Thành | Sài Gòn | Quận 1 | mua | cổng | du khách
Cầu Rồng | Đà Nẵng | lửa | sông Hàn | phun | cuối tuần
Nhật Bản | sushi | anime | Tokyo | hoa anh đào | Phú Sĩ
Hàn Quốc | kim chi | Seoul | phim | K-pop | sâm
Thái Lan | Bangkok | chùa | voi | lẩu | tuk tuk
Paris | Pháp | Eiffel | tình yêu | thủ đô | bánh
kim tự tháp | Ai Cập | tam giác | cát | Pharaoh | xác ướp
sân bay | máy bay | bay | vé | hành lý | Tân Sơn Nhất
khách sạn | ngủ | phòng | sao | du lịch | nhận phòng
siêu thị | mua | xe đẩy | hàng | tính tiền | kệ
rạp chiếu phim | bắp | vé | màn hình | tối | xem
bệnh viện | bác sĩ | bệnh | khám | giường | thuốc
trường học | học sinh | thầy cô | lớp | bài | trống
thư viện | sách | im lặng | đọc | mượn | kệ
chùa | Phật | sư | cầu | nhang | lễ
nhà thờ | Chúa | chuông | lễ | thánh giá | cầu nguyện
công viên | cây | đi dạo | ghế đá | chơi | trò
sở thú | con vật | chuồng | vé | hổ | Thảo Cầm Viên
hồ bơi | nước | bơi | tắm | phao | clo
quán net | game | máy | chơi | giờ | đêm
karaoke | hát | micro | phòng | bài | điểm
bóng đá | sân | chân | Messi | gôn | trái
cầu lông | vợt | lưới | quả | sân | đập
bơi | nước | hồ | tay | biển | chìm
yoga | dẻo | thảm | thở | tập | tư thế
chạy bộ | giày | chân | sáng | mệt | công viên
cờ vua | vua | bàn | quân | chiếu | hậu
cờ tướng | xe | pháo | mã | chiếu | sông
oẳn tù tì | búa | kéo | bao | tay | thắng
trốn tìm | núp | đếm | kiếm | nhắm mắt | chỗ
kéo co | dây | đội | mạnh | hai bên | kéo
ô ăn quan | sỏi | bốc | ô | dân | trò
lô tô | số | hội chợ | kêu | kinh | tờ
xếp hình | gạch | mảnh | ghép | tetris | tranh
rubik | xoay | màu | vuông | mặt | giải
sinh nhật | bánh | nến | tuổi | quà | thổi
đám cưới | cô dâu | chú rể | nhẫn | tiệc | phong bì
Tết | năm mới | lì xì | bánh chưng | nghỉ | pháo hoa
lì xì | tiền | Tết | đỏ | bao | trẻ con
Trung thu | trăng | bánh | đèn | lân | rằm
Halloween | ma | bí ngô | kẹo | hoá trang | tháng mười
Valentine | tình yêu | sô cô la | 14 | hoa | cặp đôi
Giáng sinh | Noel | cây thông | quà | tháng mười hai | tuyết
pháo hoa | trời | giao thừa | nổ | bắn | đẹp
táo quân | Tết | cá chép | bếp | trời | hài
áo dài | phụ nữ | truyền thống | mặc | nữ sinh | tà
áo mưa | mưa | ướt | mặc | xe máy | nilon
giày cao gót | phụ nữ | cao | đau | đi | gót
nón lá | đội | nắng | trắng | Việt Nam | chóp
váy | mặc | con gái | đầm | ngắn | xoè
son môi | đỏ | tô | con gái | miệng | trang điểm
nước hoa | thơm | xịt | mùi | chai | Pháp
nhẫn | ngón tay | cưới | đeo | vàng | kim cương
hình xăm | da | mực | đau | kim | vẽ
kẹt xe | đường | đông | trễ | còi | giờ cao điểm
đèn đỏ | dừng | xanh | vàng | ngã tư | vượt
xe buýt | trạm | đông | vé | tuyến | to
xe đạp | đạp | hai bánh | bơm | thể dục | sên
tàu hoả | ray | ga | toa | xình xịch | dài
taxi | xe | tiền | Grab | đồng hồ | tài xế
trực thăng | bay | cánh quạt | máy bay | trời | ồn
tên lửa | bay | vũ trụ | phóng | NASA | lửa
khinh khí cầu | bay | nóng | giỏ | gió | tròn
tàu ngầm | nước | biển | lặn | sâu | quân
ngủ gật | buồn ngủ | gục | mắt | lớp | đầu
ngáy | ngủ | ồn | mũi | đêm | tiếng
mất ngủ | đêm | mắt | cà phê | thức | cừu
nằm mơ | ngủ | giấc | thấy | đêm | ác mộng
đau răng | nha sĩ | sâu | nhổ | nhức | miệng
cảm cúm | sốt | ho | mũi | thuốc | bệnh
say xe | ói | chóng mặt | thuốc | xe | túi
hắt hơi | mũi | xì | bụi | cảm | ách
nấc cụt | uống nước | hù | cổ họng | tiếng | liên tục
giảm cân | mập | ăn | ký | tập | ốm
mắc cỡ | đỏ mặt | ngại | xấu hổ | che | con trai
ghen | người yêu | khác | giận | cặp đôi | Hoạn Thư
thất tình | buồn | chia tay | khóc | yêu | bỏ
tỏ tình | yêu | nói | thích | hoa | đồng ý
cầu hôn | nhẫn | quỳ | cưới | đồng ý | vợ
người yêu cũ | chia tay | quen | xưa | nhắn | buồn
ế | người yêu | độc thân | một mình | cưới | lâu
crush | thích | thầm | yêu | người | nhìn
thả thính | cá | câu | tán | thích | nói
nói dối | thật | mũi dài | tin | Pinocchio | xạo
bí mật | nói | giấu | biết | kể | im
nhiều chuyện | nói | hàng xóm | kể | người khác | tám
trễ giờ | muộn | đi làm | chờ | kẹt xe | hẹn
quên | nhớ | đầu | não | già | để
tự sướng | chụp | điện thoại | mặt | selfie | gậy
livestream | bán hàng | trực tiếp | Facebook | xem | chốt đơn
TikTok | nhảy | video | ngắn | lướt | app
Facebook | bạn bè | đăng | like | xanh | mạng
YouTube | video | kênh | xem | đăng ký | đỏ
trí tuệ nhân tạo | AI | máy | robot | ChatGPT | thông minh
robot | máy | người | sắt | tự động | thông minh
hacker | máy tính | tấn công | mật khẩu | mạng | trộm
camera | quay | an ninh | nhìn | trộm | hình
máy in | giấy | mực | kẹt | văn phòng | tài liệu
máy chấm công | vân tay | trễ | giờ | công ty | mặt
email | gửi | thư | hộp | công việc | @
Excel | bảng | ô | tính | công thức | xanh
tiếng Anh | nói | nước ngoài | học | IELTS | hello
toán | số | cộng | học | tính | khó
thi | điểm | đậu | học | trường | giấy
bài tập về nhà | học | làm | cô giáo | chép | tối
học thêm | thầy cô | tối | tiền | trường | lớp
ngày đầu đi học | khóc | mẹ | trường | mẫu giáo | lớp một
trống | đánh | trường | dùi | tiếng | nhạc
đàn guitar | dây | nhạc | gảy | gỗ | hát
sáo | thổi | trúc | nhạc | lỗ | diều
bolero | nhạc | buồn | vàng | hát | xưa
rap | nhanh | lời | nhạc | Đen Vâu | vần
phim ma | sợ | đêm | hét | kinh dị | xem
phim Hàn | khóc | oppa | tình cảm | Netflix | tập
hoạt hình | trẻ con | phim | vẽ | Disney | xem
Harry Potter | phù thuỷ | kính | đũa phép | sẹo | trường
Titanic | tàu | chìm | băng | Jack | tình yêu
Người Nhện | tơ | bay | Marvel | đỏ | leo
Batman | dơi | đen | Joker | xe | đêm
sách | đọc | trang | chữ | giấy | thư viện
báo | đọc | tin | giấy | sáng | mạng
thư tình | viết | yêu | giấy | gửi | tay
nhật ký | viết | ngày | bí mật | sổ | khoá
kho báu | cướp biển | vàng | bản đồ | đào | rương
vàng | tiền | đeo | SJC | mắc | kim loại
cây xương rồng | gai | sa mạc | nước | xanh | chậu
hoa hồng | gai | đỏ | tình yêu | tặng | Valentine
hoa sen | bùn | hồng | quốc hoa | ao | Đồng Tháp
hoa mai | Tết | vàng | miền Nam | cây | đào
cây thông | Noel | Đà Lạt | xanh | nhọn | trang trí
rừng | cây | thú | xanh | lạc | gỗ
xe đẩy em bé | con | nằm | bốn bánh | mẹ | đi dạo
nồi cơm điện | gạo | nấu | chín | cắm | nút
móc khoá | chìa | treo | gấu | lưu niệm | nhỏ
bưu thiếp | gửi | hình | du lịch | viết | tem`;
export const NOI_TXT = `# Nối từ: mỗi dòng là tiếng đầu, rồi các tiếng đi sau. Từ ngoài danh sách này thì bạn cùng chơi quyết định.
ăn: cơm uống chơi mặc nói năn sáng trưa tối vặt mừng cưới cắp gian ý
áo: dài mưa khoác quần thun cưới giáp len tắm phông
âm: nhạc thanh lịch thầm u mưu điệu
an: toàn tâm ninh ủi nhàn cư bình
anh: em hùng chị tài đào dũng họ
ánh: sáng mắt nắng trăng đèn
ảo: thuật giác ảnh tưởng vọng
ba: lô mẹ má ngày bốn gai hoa
bà: con ngoại nội mẹ lão già
bài: hát học tập thơ toán báo viết làm tây vở thi
bàn: tay chân ghế phím bạc luận ủi học đạp thờ
bán: hàng buôn kính đảo thân lẻ
bạn: bè thân học đời trai gái đọc
bánh: mì xèo chưng tét bao kem xe ngọt quy canh trái lái cuốn
bão: tố lụt giông bùng táp
bay: bổng lượn nhảy đêm hơi
bằng: lòng chứng khen cấp lái phẳng hữu
bắt: đầu tay buộc chước cóc gặp nạt
bầu: trời cử bạn không bí sữa
bề: mặt ngoài bộn trên
bè: bạn phái đảng lũ
bể: bơi cá nước khơi dâu
bến: xe cảng đò tàu đỗ
bệnh: viện tật nhân tình án
bí: mật quyết ẩn đao ngô danh kíp
bia: đá mộ hơi tươi miệng
biển: cả báo đảo khơi số hiệu động
bình: minh yên thường an luận tĩnh hoa nước chọn
bóng: đá đèn rổ chuyền tối bay mát râm dáng
bông: hoa tai băng đùa lúa gòn
bơi: lội chải thuyền
bụi: bặm cây đời phấn
bữa: ăn cơm tiệc trưa tối
bước: chân đi tiến nhảy ngoặt
cá: heo voi mập chép nhân tính cược kho mè ngựa
cà: phê chua rốt vạt tím
cách: mạng thức biệt ly điệu tân
cái: bàn ghế nết bang
cảm: ơn giác xúc động hứng tình ứng lạnh thông
canh: chua gác tác cua giữ
cánh: đồng cửa tay buồm chim diều
cảnh: sát vật đẹp báo giác quan
cao: su nguyên thủ ốc cấp siêu quý
cát: bụi vàng sỏi tường
cắt: giảm tóc cỏ may
câu: cá hỏi đố chuyện lạc nói đối
cây: cối xanh cầu bút trồng cảnh thông
cầu: thang vồng lông thủ hôn nguyện may mong
chai: lọ sạn nước lì
chân: thành thật trời dung lý tay
chăm: chỉ sóc học lo chú
chanh: chua dây muối
chào: hỏi đón mừng mời
cháo: lòng gà trắng
chạy: bộ đua chọt trốn nhảy
chậm: chạp rãi trễ tiến
chè: xanh đậu chén
chế: độ biến tạo giễu ngự
chỉ: huy đạo số dẫn trích tiêu
chìa: khoá tay
chiến: tranh thắng đấu sĩ lược dịch
chiều: cao tối cuối chuộng tà
chim: cút sẻ én chóc bồ cảnh
chính: phủ xác thức trị nghĩa diện
chó: sói mực săn
chợ: búa nổi đêm trời quê
chơi: bời đùa game khăm trội
chú: ý rể bác trọng tâm thích
chua: ngọt cay xót chát
chùa: chiền cổ
chuông: báo cửa gió
chuyện: trò tình phiếm cười
chuyến: bay đi xe tàu
chữ: viết cái số ký nghĩa
cô: giáo đơn dâu gái bác tiên
cổ: tích điển kính xưa vũ áo tay
công: viên việc ty an bằng nhân cộng thức chúa nghiệp lao
cơm: nước tấm rang chiên nhà áo hộp
cơn: mưa gió bão giận ác
con: người cái đường số trai gái mèo cháu dấu
của: cải hiếm
cửa: sổ hàng tiệm sông biển nhà ải
cười: đùa nhạo khẩy ngất duyên
cưới: hỏi vợ xin
dài: dòng hạn lâu thượng
dạo: chơi phố bước đầu
dao: động kéo găm phay
dân: tộc ca số cư gian làng quân chủ
dầu: ăn mỏ gội hoả gió
dây: chuyền điện thừng leo mơ dưa
dễ: dàng thương chịu dãi tính
diều: hâu giấy sáo
diễn: viên đàn tả đạt xuất
dịu: dàng ngọt mát hiền
dòng: sông chảy họ người kênh
du: lịch học khách xuân dương côn
dưa: hấu leo chuột cải gang lưới
dũng: cảm khí sĩ mãnh
đá: bóng banh quý vôi lửa cầu lạnh
đại: học dương lý gia bàng diện
đàn: ông bà hồi áp tranh bầu gà
đánh: giá nhau răng bài đàn thức vần
đảo: hoang lộn ngược quốc chính
đạo: đức diễn lý phật
đau: khổ đớn lòng buồn đầu lưng
đậu: phụ xanh đỏ phộng nành hũ
đất: nước đai liền sét phèn
đầu: tiên bếp tư đuôi gối năm óc
đẹp: đẽ trai gái lòng mắt
đèn: lồng pin đỏ dầu điện đường
đêm: khuya hôm trăng nay
đi: học làm chơi bộ đứng lại
đĩa: bay nhạc hát
điện: thoại ảnh tử lực nước báo giật
điểm: số danh thi tâm tựa yếu
điều: kiện tra hoà ước khiển độ lệ
đồ: ăn chơi dùng vật đạc sộ cổ
đôi: mắt tay đũa co giày lứa
đối: thủ thoại diện xử đáp tượng
độc: lập giả đáo quyền thân ác
đội: tuyển trưởng ngũ bóng hình
đồng: hồ ruộng bào ý hành nghiệp tiền phục quê
động: vật đất viên cơ lực lòng
đơn: giản vị côi sơ từ
đời: sống người thường tư
đu: đưa quay đủ dây
đủ: đầy điều dùng
đua: xe tranh đòi thuyền ngựa
đường: phố xá sắt cong thốt phèn bay
em: bé gái trai út
ếch: nhái ương
gà: mái trống con rán luộc gật mờ
gái: quê đẹp làng
ganh: đua tị ghét
gạo: nếp lứt tẻ cội
gần: gũi xa đây nhà
ghế: đá dựa sofa bành
ghi: nhớ chép âm bàn danh
gia: đình vị súc sư tài hạn
giá: cả trị đỗ rét sách như
giải: trí thưởng khát pháp phóng đáp quyết
giao: thông thừa dịch tiếp hàng lưu
giày: dép vò da cao xéo
giấc: mơ ngủ mộng
giấy: tờ báo phép khen vụn
gió: mùa bão bấc lốc mát
giỏi: giang toán
giọng: nói hát ca điệu
giọt: nước lệ mưa sương
giống: nhau nòi hệt
giờ: giấc học phút ra
giường: chiếu ngủ bệnh
gương: mặt mẫu soi vỡ
hài: hước lòng hoà kịch cốt
hải: sản đảo quân dương cảng âu
hành: động khách lý trình tinh chính lá hạ
hàng: hoá xóm rào hiệu không ngang quán
hạnh: phúc kiểm
hát: hò ca chèo ru xẩm
hạt: giống dẻ điều mưa tiêu
hay: ho quên
hấp: dẫn tấp thụ hối
hiền: lành hoà từ hậu dịu
hiểu: biết lầm ý
hiệu: quả sách trưởng ứng lệnh
hình: ảnh dáng thức vẽ học sự
hoa: hồng sen mai quả tươi văn tay hậu mỹ
hoà: bình thuận giải nhạc hợp tan
hoạ: sĩ mi tiết báo
học: sinh tập hỏi bài phí trò vấn hành kỳ
hỏi: han thăm đáp cung
hồ: nước bơi sơ hởi cá
hội: chợ hè hoạ nghị trường an
hôm: nay qua sau mai
hơi: nước thở ấm hướng
hồng: hào nhan ngọc
hợp: tác lý đồng lệ
hương: thơm vị hoa quê
hy: vọng sinh hữu
im: lặng lìm ắng
in: ấn ảnh dấu
kẻ: thù cướp trộm gian
kem: que đánh dưỡng ly
kẹo: dẻo kéo mút ngọt lạc
kéo: co dài cày lưới
kết: quả hôn bạn thúc nối
khách: sạn hàng quan mời du
khám: phá bệnh xét nghiệm
khẩu: trang phần vị hiệu súng
khí: hậu cầu thế quản phách
khó: khăn chịu tính nhọc
khoá: học cửa luận kéo
khoai: lang tây môn mì
khóc: lóc than nhè
khô: ráo khan cạn bò mực
không: khí gian quân trung ai
khởi: động hành nghĩa đầu
kiến: thức trúc lửa nghị thiết
kinh: tế doanh nghiệm dị khủng
kỷ: niệm luật lục nguyên
kỳ: lạ diệu nghỉ quan thi
kính: trọng mát lúp râm chào
lá: cây cờ thư bài phổi chắn
lạc: đà quan đường hậu lối
lái: xe buôn đò
làm: việc quen bài biếng ăn đẹp
làng: quê xóm mạc nghề
lãng: mạn phí quên
lạnh: lẽo lùng giá buốt nhạt
lau: chùi nhà sậy
leo: núi trèo cây lét
lên: xe đường tiếng án
lễ: hội phép vật phục tân
lịch: sử sự trình thiệp
lo: lắng âu toan
lòng: tốt tham dạ vòng mẹ
lớn: lao tuổi lên mạnh
lời: nói khuyên hứa ca giải
lớp: học trưởng mẫu
lửa: trại tình đạn
lúa: gạo mì chín
luật: sư pháp lệ chơi
luyện: tập thi kim
lưng: chừng ong còng
lười: biếng nhác
ly: kỳ nước hôn tán
má: hồng đào
mái: nhà tóc chèo ấm
màn: hình cửa đêm trời
mạng: lưới nhện sống
mạnh: mẽ khoẻ dạn
mát: mẻ lành tay
màu: sắc nhiệm mè xanh đỏ
máy: bay tính móc giặt lạnh ảnh cày
mắt: kính cá mèo xanh
mặt: trời trăng nạ đất hồ bàn
mẹ: con hiền chồng già
mèo: mun con hoang
miền: núi quê nam trung
miệng: lưỡi giếng
minh: hoạ mẫn bạch tinh
món: ăn quà hàng nợ
mong: manh chờ ước muốn đợi
môi: trường giới son
mới: mẻ tinh lạ
mùa: xuân hè thu đông màng
mua: sắm bán hàng chuộc
mưa: rào phùn gió đá
múa: rối lân hát
mừng: rỡ tuổi
mực: nước ống khô
mỹ: phẩm thuật vị nhân
nam: châm giới sinh
năm: tháng mới học nay
nắng: mưa gắt ấm nôi
nấu: ăn nướng cơm
ngành: nghề học
ngày: xưa đêm tháng lễ mai
ngân: hàng hà nga
nghe: nhạc lời lén
nghề: nghiệp nông
nghỉ: ngơi học hè lễ
nghĩa: vụ khí tình
nghiệp: vụ dư
ngọc: trai bích hoàng
ngon: miệng lành ngọt
ngọt: ngào bùi lịm
ngôi: sao nhà báu
ngôn: ngữ từ tình
ngủ: ngon gật trưa say
người: lớn yêu ta mẫu nhà thân
ngữ: pháp văn âm
ngựa: vằn ô chiến
nhà: cửa văn thơ hàng bếp nước báo máy
nhạc: sĩ cụ trẻ nền phim
nhân: viên vật dân loại tài hậu ái
nhanh: nhẹn chóng trí
nhảy: múa dây cầu
nhiệt: độ tình đới
nhớ: nhung thương nhà
nhẹ: nhàng nhõm dạ
niềm: vui tin
nói: chuyện dối đùa năng thật
nón: lá bảo
nông: dân thôn sản nghiệp
nổi: tiếng bật giận loạn
nồi: cơm lẩu đất
nội: dung quy trợ tâm
nụ: cười hoa hôn
núi: non rừng lửa đồi
nuôi: dưỡng con nấng
nước: mắm mắt ngoài hoa ngọt biển lã
nữ: sinh hoàng trang tính
ông: bà nội ngoại chủ
ong: mật bướm vàng
ổn: định thoả
pha: trò lê trà
phấn: đấu khởi son
pháo: hoa đài
pháp: luật sư
phim: ảnh trường
phòng: khách ngủ học cháy tắm
phố: xá cổ phường
phong: cảnh tục trào bì cách
phương: pháp tiện hướng
quà: tặng cáp vặt
quả: cầu táo bóng đất
quan: trọng tâm sát hệ
quán: ăn quân nước cà
quảng: cáo trường bá
quân: đội sự nhân
quần: áo đùi vợt đảo
quê: hương nhà mùa
quốc: gia tế ca khánh
quyết: định tâm liệt
quyền: lợi lực anh
rau: củ muống xanh cải
răng: miệng hàm khôn
râu: ria
rừng: núi rậm thông
ruộng: đồng lúa vườn
rượu: vang nếp bia
sách: vở giáo báo
sáng: tạo suốt sủa kiến tác
sao: chép băng biển hôm
sân: khấu trường bay vận chơi
sắc: đẹp màu sảo
sinh: nhật viên sống động
sóng: gió biển thần
sông: ngòi nước núi
sống: động lưng còn
số: phận lượng đếm nhà
sớm: mai muộn
sơn: hà dầu móng
suối: nước nguồn tóc
sư: tử phụ phạm
sự: thật nghiệp kiện
sức: khoẻ mạnh lực
sương: mù mai khói
tai: nạn nghe hoạ
tài: năng xế khoản sản liệu
tay: chân nghề áo nải
tâm: hồn sự trạng lý
tập: thể trung vở luyện
tắm: rửa biển nắng
táo: bạo tàu quân
thác: nước loạn
tháng: ngày năm giêng
thanh: niên bình toán long
thành: phố công thật tích
thầy: cô giáo thuốc
thể: thao dục hiện
thế: giới hệ kỷ
thiên: nhiên tài đường thần
thịt: bò kho nướng
thơ: ca mộng ngây
thời: gian tiết trang sự
thơm: ngon phức
thư: viện giãn ký tình
thuốc: lá tây men
thuỷ: triều thủ sản tinh
thuyền: buồm trưởng rồng
thương: hiệu yêu mại nhớ
tiếng: nói động vang cười
tiền: bạc tệ lương mặt
tiệc: tùng cưới
tin: tưởng tức nhắn học
tình: yêu cảm bạn hình
tinh: thần tế nghịch khôi
tính: toán cách tình
to: lớn nhỏ tiếng
toán: học tử
tóc: tai bạc mai
tôm: hùm khô cua
trà: đá sữa xanh
trái: cây tim đất
trang: trí sức phục trại
tranh: luận đua giành ảnh
trăng: tròn khuyết mật
trẻ: con em trung
trí: tuệ nhớ óc
trò: chơi chuyện đùa
trong: sáng trẻo veo
trời: đất mưa xanh
trống: trải rỗng đồng
trường: học kỳ hợp thành
trưởng: thành nhóm
tuổi: thơ trẻ tác
tủ: lạnh sách quần
tươi: cười tắn mát
tương: lai lân ớt
từ: điển bi chối
tự: do tin nhiên
uống: nước rượu trà
ước: mơ nguyện lượng
vàng: bạc son ươm
văn: hoá học phòng minh
vật: lý chất vã
về: nhà quê hưu
viên: mãn chức
việc: làm nhà
viện: trợ phí
vui: vẻ mừng tươi chơi
vườn: hoa tược rau
xa: xôi cách lạ
xanh: tươi mát lá
xe: đạp máy hơi cộ
xinh: đẹp xắn tươi
xuân: hạ sắc
yêu: thương quý đời cầu
yên: tĩnh lặng bình ngựa`;
