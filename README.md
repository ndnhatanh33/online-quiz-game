# Sân chơi Con Giáp

Nhiều trò chơi chung qua một đường link, chạy trên trình duyệt điện thoại hoặc máy tính. Người chơi không cần tài khoản.

- **Trở thành Tỷ phú**: đố vui cho 2 đến 8 người, có sẵn hơn 1.200 câu hỏi thuộc 20 chủ đề, có câu chọn đáp án, câu đoán emoji và câu sắp xếp.
- **Escape room**: 2 người cùng phe giải đố để thoát. Có 14 phòng: *Thoát tàu*, *Vụ án biệt thự*, *Đoàn tàu tốc hành*, *Đêm ở bảo tàng*, *Cướp ngân hàng*, *Kim tự tháp*, *Tàu ngầm dưới đáy biển*, *Rừng cổ*, *Ngôi nhà cổ ngày Tết*, *Lâu đài phù thủy*, *Làng cổ tích*, *Trường học lúc nửa đêm*, *Phim trường ma* và *Bệnh viện bỏ hoang* (ba phòng cuối có hù dọa).

Chọn trò ở màn hình đầu. Đã vào phòng thì chủ phòng bấm **Đổi trò**.

## Cài thành app và vào phòng bằng mã

Trang cài được ra màn hình chính như một app, không qua CH Play hay App Store.

- **Android:** mở bằng Chrome, bấm **Cài app** trong game (hoặc ba chấm > *Thêm vào màn hình chính*).
- **iPhone:** mở bằng Safari, bấm **Chia sẻ** > *Thêm vào MH chính* > *Thêm*.

Vào phòng khỏi cần mã: mỗi máy bấm **Đặt mật khẩu chung** một lần và gõ giống nhau (từ 10 ký tự). Hai máy hiện ba hình giống nhau là đúng. Từ đó mở game là thấy nhau, ai bấm **Tạo phòng** thì máy kia có nút **Vào phòng của...** (`src/group.ts`). Cả hai phải đang mở game. Máy chỉ lưu khoá sinh từ mật khẩu; ai biết mật khẩu đều vào được phòng.

Vào bằng mã: chủ phòng bấm **Tạo phòng** và đọc mã 6 ký tự, người kia bấm **Nhập mã phòng** rồi gõ mã (dán link cũng được). Mã dùng trong 15 phút, chỉ khi còn ở phòng chờ và máy chủ phòng đang mở game. Người dùng app và người dùng trình duyệt vào chung phòng được.

Tắt app giữa trận thì mở lại và bấm **Vào lại phòng đang chơi**, trong vòng 12 giờ. App vẫn cần mạng để mở.

## Cách chơi Trở thành Tỷ phú

Trong game có mục **Luật chơi** ở màn hình đầu và trong menu.

1. Mở trang, nhập tên và chọn con giáp.
2. Bấm nút mã QR để mời: đọc mã 6 ký tự, quét QR hoặc gửi link phòng.
3. Chủ phòng để **Ngẫu nhiên** cho game tự phối các chủ đề, hoặc tự chọn chủ đề. Chọn số câu (10, 15 hoặc 20) rồi bấm **Cất cánh**. Khách vào sau khi trận bắt đầu thì chỉ xem.
4. Chọn đáp án rồi **nhấn giữ** nút ở giữa để chốt. Đủ người chốt mới lật đáp án. Mỗi câu tối đa **1 phút**, hết giờ mà chưa chốt thì 0 điểm câu đó.
5. Tất cả bấm **Tiếp** để sang câu sau.

Để **Ngẫu nhiên** thì khoảng 1/4 số câu là **câu lạ**, chủ phòng tắt được bằng nút **Câu lạ**:

- **Đoán emoji**: nhìn dãy emoji rồi chọn 1 trong 4 đáp án.
- **Sắp xếp**: chạm lần lượt 4 mục theo đúng thứ tự, chạm lại một mục để xếp lại từ đó. Đúng cả 4 mới có điểm, không dùng được 50:50.

| Trường hợp | Tiền |
|---|---|
| Đúng câu dễ / vừa / khó | 100 / 200 / 300 triệu |
| Đúng từ câu thứ 3 liên tiếp | Thêm 50 triệu mỗi câu |
| Đúng và nhanh nhất trong câu | Thêm 50 triệu |
| Đúng câu do người khác đố | 200 triệu |
| Hoà điểm cao nhất | Tối đa 3 câu phụ, vẫn hoà thì đồng hạng nhất |

- **Nhắc**: chốt xong thì nhắc được người chưa chốt, tối đa 3 lần, cách nhau 10 giây. Bị nhắc lần 3 mà 10 giây sau vẫn chưa chốt thì mất điểm câu đó. Phòng 2 người: người nhắc trả lời đúng thì nhận thêm phần tiền của người kia.
- **50:50** và **x2**: mỗi loại dùng 1 lần mỗi trận, bấm trước khi chốt.
- **Đố nhau**: mỗi người soạn tối đa 5 câu. Người soạn không trả lời câu của mình.
- **Thử thách**: người thua quay ngẫu nhiên, được đổi 1 lần.
- Ai mất kết nối quá 30 giây thì người còn lại có nút **Bỏ qua**. Mở lại link phòng trên cùng máy, cùng trình duyệt thì chơi tiếp với điểm cũ.

## Mười bốn phòng escape room

Bấm **Đổi trò** rồi chọn phòng. Mỗi phòng có 4 đến 5 màn, chơi 2 người, cùng Máy hoặc một mình, hình 2D hoặc 3D.

- Trừ Thoát tàu, mười ba phòng còn lại ghép từ 28 dạng câu đố trong `src/rooms/kit.ts`. Mỗi chuyến rút lại dạng đố, đáp án, đồ vật và chỗ để. Máy chủ phòng nhớ 4 chuyến gần nhất của từng phòng để chọn chuyến khác. Kho có hạn nên chơi nhiều vẫn gặp lại dạng quen.
- Nội dung từng phòng ở `src/rooms/data.ts`, hình ở `src/rooms/art.ts`, cách ghép màn ở `src/rooms/build.ts`.
- **Vụ án biệt thự** và **Đoàn tàu tốc hành**: dấu vết rải ở bốn màn đầu, màn cuối phải gọi đúng tên thủ phạm.
- **Tàu ngầm**: nước dâng dần theo đồng hồ, chỉ là hình, không trừ thêm giờ.
- **Bệnh viện bỏ hoang** có hình và tiếng giật mình, **Trường học lúc nửa đêm** và **Phim trường ma** cũng có nhưng thưa bằng nửa. Vào **Menu** để giảm hù dọa, chỉ ảnh hưởng máy của mình.

## Luật chung và phòng Thoát tàu

Mọi phòng dùng chung luật dưới đây. Đúng 2 người, chơi cùng phe: lục phòng, nhặt đồ, giải từng màn để thoát. Phòng 5 màn được thêm 1/4 thời gian. Riêng Thoát tàu, mỗi chuyến đổi mật mã, chỗ giấu pin, luật của từng ổ khoá (ví dụ bấm ngược, công tắc ngược với đèn) và dạng đố của hai lớp két sắt.

| Mức | Thời gian |
|---|---|
| Dễ | 25 phút |
| Vừa | 18 phút |
| Khó | 12 phút |

Nhập sai trừ 30 giây. Có 3 gợi ý, mỗi lần trừ 1 phút. Một người mất mạng thì đồng hồ tạm dừng. Luật và câu đố nằm ở `src/escape.ts`, hình ở `src/escape-art.ts`, giao diện ở `src/escape-ui.ts`.

Mỗi máy tự chọn hình **2D** hoặc **3D** ở phòng chờ, hoặc trong Menu lúc đang chơi; hai người chọn khác nhau vẫn chơi chung được. Bản 3D (`src/escape-3d.ts`, dùng Three.js, giấy phép MIT) chỉ đổi cách nhìn và đi lại, câu đố giữ nguyên. Điện thoại: kéo bên trái để đi, bên phải để xoay. Máy tính: W A S D, kéo chuột, E. Máy không có WebGL tự chuyển về 2D.

### Không có bạn chơi cùng

Bấm **Chơi một mình** ở màn hình đầu, chọn **Escape room**, rồi chọn:

- **Cùng Máy:** máy ngồi bên kia (`src/mate.ts`). Chạm vào manh mối rồi bấm **Kể cho Máy**, hoặc gõ trong chat. Máy kể lại thứ nó thấy, làm phần bên nó và giữ cần cùng bạn. Ở màn chung phòng, máy chỉ giải giúp khi kẹt lâu (dễ 1 phút, vừa 2 phút, khó hơn 3 phút); nhắn "giúp" để máy làm ngay, "khoan" để máy đợi.
- **Một mình:** bạn điều khiển cả hai nhân vật, bấm nút **Đổi** để qua lại. Cầu dao giữ một lúc thì tự chốt.

Kỷ lục ba kiểu chơi (hai người, cùng máy, một mình) tính riêng.

## Đấu với máy

Bấm **Chơi một mình** ở màn hình đầu, để nguyên game **Tỷ phú**. Không cần bạn chơi cùng và không cần mạng sau khi trang đã mở. Ở phòng chờ, bấm nút **Máy** để đổi mức:

| Mức | Tỉ lệ máy đúng ở câu dễ / vừa / khó |
|---|---|
| Dễ | 55% / 40% / 25% |
| Vừa | 75% / 60% / 45% |
| Khó | 92% / 80% / 65% |

Máy theo đúng luật như người, nhưng chỉ nhắc bạn tối đa 2 lần mỗi câu.

## Khi mạng yếu

- Mất mạng hay tải lại trang thì game tự nối lại, trận và điểm vẫn còn.
- Phòng chờ và **Menu** có chấm màu cạnh tên: xanh là tốt, vàng là chập chờn, đỏ là mất. Nối thẳng thì có thêm độ trễ (ms).
- Máy bạn rớt mạng thì hiện **Mạng của bạn đang rớt**, không báo nhầm là người kia mất kết nối. Người kia tự đóng game thì báo **đã thoát game**.
- Tỷ phú: vắng quá 30 giây thì có nút **Bỏ qua**.
- Escape room: đồng hồ dừng khi có người mất mạng. Quá 30 giây thì người còn lại có nút **Làm luôn phần của** bạn, chơi cả hai nhân vật bằng nút **Đổi**. Bạn vào lại thì tự nhận phần của mình, đồ và cửa đã mở vẫn còn.
- Khoá màn hình hoặc sang app khác thì điện thoại có thể ngắt game, máy kia thấy như mất kết nối. Mở lại game là tự nối.

## Trò hai người

Bấm **Đổi trò**, nhóm **Trò hai người**. Mỗi ván 5 đến 15 phút, cần đúng 2 người; riêng Nối từ chơi được với Máy.

| Trò | Cách chơi | Nội dung |
|---|---|---|
| Vẽ hình đoán chữ | Một người vẽ, người kia gõ đoán, nhanh thì cả hai điểm cao | 340 từ, 3 mức |
| Gỡ bom qua lời nói | Một người thấy bom, người kia giữ sách | 8 loại mô-đun, bom và sách sinh mới mỗi ván |
| Hiểu nhau cỡ nào | Người này trả lời, người kia đoán | 200 câu, mỗi người tự thêm được 10 câu |
| Cấm từ | Tả từ mà không nói 5 chữ cấm | 252 thẻ |
| Nối từ | Nối tiếng cuối, hết giờ mất mạng | Khoảng 1.800 từ; từ ngoài danh sách thì bạn kia duyệt |

- Đồng hồ chỉ chạy khi cả hai có mặt. Mỗi lượt có đúng một máy giữ đồng hồ nên hai máy không bao giờ ra hai kết quả.
- Code: luật ở `src/duo/` (mỗi trò một file), nội dung ở `src/duo/words.ts`, giao diện ở `src/duo-ui.ts`. Test: `tests/duo.test.ts`, `tests/pairs.mjs`.

### Đố tự tay làm và màn trùm

- Sáu dạng tự tay làm (`HANDS` trong `src/rooms/kit.ts`): trượt tranh, đặt cân, xoay gương, gõ nhịp, kéo qua mê lộ, ghép hai nửa. Chuyến nào cũng có ít nhất một.
- Màn cuối của mọi phòng trừ Thoát tàu là màn trùm (`src/rooms/boss.ts`), sáu kiểu: gỡ bom, đấu bùa, trốn bóng ma, đấu nhịp, ghép hai nửa, rượt đuổi. Phòng nào kiểu nào thì ghi ở mục `boss` trong `src/rooms/data.ts`. Thoát tàu giữ kiểu cũ.

### Ngã rẽ và cái kết

Bảy phòng có ngã rẽ: Biệt thự, Lâu đài, Tốc hành, Cướp ngân hàng, Phim trường ma, Rừng cổ, Làng cổ tích. Hai người phải chọn cùng một lối. Mỗi lối có màn riêng hoặc màn trùm riêng, và một cái kết riêng. Bảng kết quả ghi đã mở mấy kết, lưu trên từng máy. Khai báo ở mục `fork` trong `src/rooms/data.ts`.

## Nói chuyện bằng mic

Bấm nút mic để nói. Mic luôn tắt khi vừa vào trang. Có người bật mic thì nhạc nền tắt, hiệu ứng nhỏ lại.

- **Hai đường tiếng:** nối thẳng được thì đi bằng WebRTC. Không nối được, hoặc nối được mà 4 giây không có tiếng, thì tự chuyển sang MQTT, được thì tự về lại. Tiếng qua MQTT nén ADPCM 16 kHz (khoảng 0,5 MB mỗi phút nói cho mỗi server, gửi qua hai server), mã hoá bằng khoá phòng, chỉ gửi khi có người nói. Đường này trễ hơn và phụ thuộc server công cộng miễn phí.
- **Menu > Mic và loa** có ba chế độ: **Loa ngoài** (bạn kia nói thì mic mình tạm khép), **Đeo tai nghe** (hai bên nói cùng lúc), **Bấm giữ để nói** (hợp khi hai máy ở chung phòng).
- Cùng màn đó có thanh đo mic, nút thu 3 giây rồi nghe lại, và cho biết tiếng đang đi đường nào, trễ và mất bao nhiêu.
- Game nghe thấy tiếng mình dội về thì báo máy bên kia khép mic chặt hơn trong 1 phút.
- Code: `src/voice.ts` (trình duyệt), `src/voice-relay.ts` (nén, bộ đệm, cổng mic). Đo server: `node tests/voice-probe.mjs`.

## Nhạc nền

Nhạc do game tự tạo bằng Web Audio, giai điệu soạn riêng nên không dính bản quyền. Tắt hoặc bật bằng nút nốt nhạc ở góc trên, hoặc trong menu.

## Thêm câu hỏi

**Dùng riêng trên máy bạn:** ở phòng chờ, chủ phòng bấm **Excel**, rồi dán ô copy từ Excel hoặc chọn file `.xlsx`. Có link tải file mẫu ngay trong đó.

**Dùng cho mọi người:** sửa file trong thư mục `data/`. Mỗi câu một dòng, 7 phần cách nhau bằng dấu `|`:

```
độ khó|câu hỏi|đáp án đúng|đáp án sai|đáp án sai|đáp án sai|giải thích
```

Độ khó: 1 là dễ, 2 là vừa, 3 là khó. Game tự trộn thứ tự đáp án. Câu emoji ghi phần câu hỏi là `🦁👑 // Phim nào đây?`. Câu sắp xếp bắt đầu bằng `Sắp xếp: ` và ghi bốn mục theo đúng thứ tự. Mỗi câu cần một dòng nguồn cùng vị trí trong `docs/nguon/`. Nếu có dòng sai định dạng hoặc trùng câu, bước deploy sẽ dừng và báo lỗi, bản đang chạy giữ nguyên.

## Đưa lên GitHub Pages

1. Vào repo > **Settings** > **Pages** > **Build and deployment** > **Source** > chọn **GitHub Actions**.
2. Merge code vào nhánh `main`.
3. Vào tab **Actions**, chờ workflow **Đưa game lên GitHub Pages** xong. Link game hiện trong bước `deploy`.

## Khi vừa cập nhật game

Hai máy phải mở cùng một bản, nếu không câu đố sẽ khác nhau. Mỗi bản có một mã (`ban.txt`), tính từ luật, câu đố và bộ câu hỏi. Máy nào giữ bản cũ thì game báo và hiện nút **Tải lại**, chưa cho bắt đầu.

## Giới hạn

- Các máy tìm nhau qua 3 server MQTT công cộng miễn phí, rồi nối thẳng bằng WebRTC. Không nối thẳng được thì đi tiếp qua MQTT. Các server này không cam kết luôn hoạt động.
- Dữ liệu phòng được mã hoá bằng mã trong link. Ai có link đều vào được phòng. Mã 6 ký tự chỉ dùng để xin mã dài đó (`src/code.ts`), dễ đọc hơn nhưng kém kín hơn link nên hết hạn sau 15 phút.
- Đáp án nằm trong mã nguồn của trang, nên người cố tình vẫn xem trước được.

## Chạy trên máy

Cần Node.js 22 trở lên.

| Lệnh | Tác dụng |
|---|---|
| `npm ci` | Cài thư viện |
| `npm run dev` | Chạy thử tại chỗ |
| `npm test` | Kiểm tra luật chơi, đồng bộ, nhập Excel |
| `npm run questions` | Kiểm tra bộ câu hỏi |
| `npm run e2e` | Chơi thử bằng trình duyệt tự động (cần Playwright) |
| `npm run build` | Tạo bản phát hành trong `dist/` |

GSAP dùng giấy phép miễn phí riêng của hãng, không phải MIT.
