package com.emir731.darvazawatch

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.compose.runtime.DisposableEffect
import org.osmdroid.config.Configuration
import org.osmdroid.tileprovider.tilesource.TileSourceFactory
import org.osmdroid.tileprovider.MapTileProviderBasic
import org.osmdroid.tileprovider.tilesource.OnlineTileSourceBase
import org.osmdroid.util.MapTileIndex
import org.osmdroid.views.overlay.TilesOverlay
import org.osmdroid.util.GeoPoint
import org.osmdroid.views.MapView
import org.osmdroid.views.overlay.Marker
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items as gridItems
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.ui.semantics.Role
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImagePainter
import coil.compose.SubcomposeAsyncImage
import coil.compose.SubcomposeAsyncImageContent
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.time.Duration
import java.time.Instant
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter
import java.text.NumberFormat
import java.util.Locale

private val Ink = Color(0xFF111916)
private val SurfaceA = Color(0xFF19221E)
private val SurfaceB = Color(0xFF202B25)
private val Line = Color(0xFF334039)
private val TextMain = Color(0xFFEDF1E9)
private val Muted = Color(0xFF9BA79D)
private val Dim = Color(0xFF718078)
private val Gold = Color(0xFFD9A441)
private val Sage = Color(0xFF9CBD9B)
private const val SITE = "https://emir731.github.io/Darvaza-Data/"
private const val RAW = "https://raw.githubusercontent.com/Emir731/Darvaza-Data/main/"

internal val translations = mapOf(
        "ENVIRONMENTAL OBSERVATORY" to Triple("ÇEVRE GÖZLEMEVİ", "DAŞKY GURŞAW GÖZEGÇILIGI", "ЭКОЛОГИЧЕСКАЯ ОБСЕРВАТОРИЯ"),
        "Field map" to Triple("Saha haritası", "Meýdan kartasy", "Карта района"),
        "Sentinel-2 candidate preview from the Darvaza project" to Triple("Darvaza projesinden Sentinel-2 aday önizlemesi", "Derweze taslamasyndan Sentinel-2 deslapky şekili", "Предварительный снимок Sentinel-2 проекта Дарваза"),
        "Candidate scene preview · not a validated crater boundary" to Triple("Aday sahne önizlemesi · doğrulanmış krater sınırı değildir", "Deslapky sahna şekili · tassyklanan krater araçägi däldir", "Предварительный снимок · не подтверждённая граница кратера"),
        "OBSERVATORY SNAPSHOT" to Triple("GÖZLEMEVİ ÖZETİ", "GÖZEGÇILIK MAGLUMATLARY", "СВОДКА ОБСЕРВАТОРИИ"),
        "RECENT PUBLISHED SNAPSHOT" to Triple("GÜNCEL YAYIMLANMIŞ KATALOG ÖZETİ", "TÄZE ÇAP EDILEN KATALOG ÝAZGYSY", "СВЕЖИЙ СНИМОК ОПУБЛИКОВАННОГО КАТАЛОГА"),
        "CATALOGUE SNAPSHOT" to Triple("KATALOG ÖZETİ", "KATALOG MAGLUMATLARY", "СНИМОК КАТАЛОГА"),
        "LAST SNAPSHOT  ·  " to Triple("SON KAYIT  ·  ", "SOŇKY ÝAZGY  ·  ", "ПОСЛЕДНИЙ СНИМОК  ·  "),
        "12 geographic themes · one observatory" to Triple("12 coğrafi tema · tek gözlemevi", "12 geografik tema · bir gözegçilik merkezi", "12 географических тем · одна обсерватория"),
        "EXPLORE  →" to Triple("KEŞFET  →", "GÖZDEN GEÇIR  →", "ИССЛЕДОВАТЬ  →"),
        "Geography topics" to Triple("Coğrafya konusu", "Geografik temalar", "Географические темы"),
        "Languages" to Triple("Diller", "Diller", "Языки"),
        "Data catalogue" to Triple("Veri kataloğu", "Maglumat katalogy", "Каталог данных"),
        "FULL INTERACTIVE OBSERVATORY" to Triple("TAM ETKİLEŞİMLİ GÖZLEMEVİ", "DOLY INTERAKTIW GÖZEGÇILIK", "ПОЛНОЦЕННАЯ ИНТЕРАКТИВНАЯ ОБСЕРВАТОРИЯ"),
        "Open the live maps, 3D terrain and analysis workspace." to Triple("Canlı haritaları, 3B araziyi ve analiz çalışma alanını açın.", "Janly kartalary, 3D relýefi we seljeriş meýdanyny açyň.", "Откройте актуальные карты, 3D-рельеф и рабочую область анализа."),
        "NATIONAL GEOGRAPHY WORKSPACE" to Triple("ULUSAL COĞRAFYA ÇALIŞMA ALANI", "MILLI GEOGRAFIK IŞ MEÝDANY", "НАЦИОНАЛЬНАЯ ГЕОГРАФИЧЕСКАЯ СРЕДА"),
        "A guided atlas of Turkmenistan. Open a topic to see its evidence, source, interpretation and scientific limits." to Triple("Türkmenistan'ın rehberli atlası. Kanıtları, kaynağı, yorumu ve bilimsel sınırlamaları görmek için bir konu açın.", "Türkmenistanyň gollanma atlasy. Subutnamalary, çeşmäni, düşündirişi we ylmy çäklendirmeleri görmek üçin temany açyň.", "Путеводный атлас Туркменистана. Откройте тему, чтобы увидеть доказательства, источник, интерпретацию и научные ограничения."),
        "ALL" to Triple("TÜMÜ", "ÄHLISI", "ВСЕ"),
        "PUBLISHED" to Triple("YAYIMLANDI", "ÇAP EDILDI", "ОПУБЛИКОВАНО"),
        "PARTIAL" to Triple("KISMİ", "BÖLEKLEÝIN", "ЧАСТИЧНО"),
        "No matching geography topic." to Triple("Eşleşen coğrafya konusu bulunamadı.", "Gözlegiňize laýyk geografik tema tapylmady.", "Подходящая географическая тема не найдена."),
        "TURKMENISTAN EXPLORER  /  " to Triple("TÜRKMENİSTAN KEŞİF ALANI  /  ", "TÜRKMENISTAN GÖZLEGI  /  ", "ОБЗОР ТУРКМЕНИСТАНА  /  "),
        "MAP LAYER / DATA VIEW" to Triple("HARİTA KATMANI / VERİ GÖRÜNÜMÜ", "KARTA GATLAKY / MAGLUMAT GÖRÜNÜŞI", "СЛОЙ КАРТЫ / ПРОСМОТР ДАННЫХ"),
        "Open the live geographic workspace to inspect this layer on the interactive map." to Triple("Bu katmanı etkileşimli haritada incelemek için canlı coğrafi çalışma alanını açın.", "Bu gatlagy interaktiw kartada öwrenmek üçin janly geografik iş meýdanyny açyň.", "Откройте интерактивную географическую среду, чтобы изучить этот слой на карте."),
        "EVIDENCE STATUS  ·  " to Triple("KANIT DURUMU  ·  ", "SUBUTNAMANYŇ ÝAGDAÝY  ·  ", "СТАТУС ДОКАЗАТЕЛЬСТВ  ·  "),
        "A catalogue entry or image preview is not, by itself, an independently validated environmental measurement." to Triple("Bir katalog kaydı veya görüntü önizlemesi tek başına bağımsız olarak doğrulanmış çevresel ölçüm değildir.", "Katalog ýazgysy ýa-da şekiliň deslapky görnüşi özbaşdak tassyklanan daşky gurşaw ölçegi däldir.", "Запись в каталоге или предварительный просмотр изображения сами по себе не являются независимо проверенным экологическим измерением."),
        "COLOUR READING GUIDE · COMMON CONVENTION" to Triple("RENK OKUMA KILAVUZU · YAYGIN KULLANIM", "REŇKLERI OKAMAK BOÝUNÇA GOLLANMA · KÖP ULANYLÝAN DÜZGÜN", "РУКОВОДСТВО ПО ЦВЕТАМ · ОБЩЕПРИНЯТАЯ СХЕМА"),
        "< 0.0 · water / non-vegetated" to Triple("< 0,0 · su / bitki örtüsü olmayan alan", "< 0,0 · suw / ösümliksiz ýer", "< 0,0 · вода / территория без растительности"),
        "0.0–0.2 · very sparse" to Triple("0,0–0,2 · çok seyrek", "0,0–0,2 · örän seýrek", "0,0–0,2 · очень редкая растительность"),
        "0.2–0.4 · sparse vegetation" to Triple("0,2–0,4 · seyrek bitki örtüsü", "0,2–0,4 · seýrek ösümlik örtügi", "0,2–0,4 · редкая растительность"),
        "0.4–0.6 · moderate vegetation" to Triple("0,4–0,6 · orta yoğunlukta bitki örtüsü", "0,4–0,6 · ortaça ösümlik örtügi", "0,4–0,6 · умеренная растительность"),
        "> 0.6 · dense green vegetation" to Triple("> 0,6 · yoğun yeşil bitki örtüsü", "> 0,6 · gür ýaşyl ösümlik örtügi", "> 0,6 · густая зелёная растительность"),
        "≤ 0 · often non-water" to Triple("≤ 0 · genellikle su değildir", "≤ 0 · köplenç suw däl", "≤ 0 · обычно не вода"),
        "> 0 · often open water" to Triple("> 0 · genellikle açık su", "> 0 · köplenç açyk suw", "> 0 · обычно открытая вода"),
        "Cooler surface" to Triple("Daha soğuk yüzey", "Has sowuk ýer üsti", "Более холодная поверхность"),
        "Intermediate surface" to Triple("Orta sıcaklıktaki yüzey", "Orta temperaturaly ýer üsti", "Поверхность со средней температурой"),
        "Warmer surface" to Triple("Daha sıcak yüzey", "Has ýyly ýer üsti", "Более тёплая поверхность"),
        "Illustrative interpretation only. The published raster's own colour bar, units and processing notes take priority; palettes may differ." to Triple("Bu yalnızca örnek bir yorumdur. Yayımlanan rasterın kendi renk skalası, birimleri ve işleme notları önceliklidir; renk paletleri farklı olabilir.", "Bu diňe düşündiriş üçin mysaldyr. Çap edilen rasteriň öz reňk şkalasy, ölçeg birlikleri we işleniş bellikleri esasy bolup durýar; reňkler tapawutlanyp biler.", "Это только пример интерпретации. Приоритет имеют собственная цветовая шкала, единицы измерения и примечания к обработке опубликованного растра; палитры могут различаться."),
        "The Darvaza Gas Crater" to Triple("Darvaza Gaz Krateri", "Derweze gaz krateri", "Газовый кратер Дарваза"),
        "What is known, what satellites have measured, and what remains uncertain." to Triple("Bilinenler, uyduların ölçtükleri ve belirsiz kalanlar.", "Belli bolan maglumatlar, hemralaryň ölçän zatlary we näbelliligini saklaýan meseleler.", "Что известно, что измерили спутники и что остаётся неопределённым."),
        "01 · WHAT IS IT?" to Triple("01 · NEDİR?", "01 · BU NÄME?", "01 · ЧТО ЭТО?"),
        "A large gas crater in Turkmenistan's Karakum Desert. Natural gas reaches the surface and burns. It is not a volcano. Published descriptions give approximate dimensions of 60–70 metres wide and about 30 metres deep; these are not a new survey." to Triple("Türkmenistan'ın Karakum Çölü'nde bulunan büyük bir gaz krateridir. Doğal gaz yüzeye çıkar ve yanar. Volkan değildir. Yayımlanmış kaynaklarda yaklaşık 60–70 metre genişlik ve 30 metre derinlik verilir; bunlar yeni bir ölçüm değildir.", "Türkmenistanyň Garagum çölündäki uly gaz krateridir. Tebigy gaz ýeriň ýüzüne çykyp ýanýar. Bu wulkan däldir. Çap edilen çeşmelerde ini takmynan 60–70 metr, çuňlugy 30 metr töweregi diýlip görkezilýär; bu täze ölçeg däldir.", "Крупный газовый кратер в пустыне Каракумы в Туркменистане. Природный газ выходит на поверхность и горит. Это не вулкан. В опубликованных описаниях указаны примерные размеры: 60–70 метров в ширину и около 30 метров в глубину; это не результаты нового обследования."),
        "02 · HOW DID IT FORM?" to Triple("02 · NASIL OLUŞTU?", "02 · OL NÄDIP DÖREDI?", "02 · КАК ОН ОБРАЗОВАЛСЯ?"),
        "The best-known explanation links the crater to Soviet-era gas exploration and a ground collapse above an underground cavity. The full event is not documented consistently in public records." to Triple("En yaygın açıklama, krateri Sovyet dönemindeki gaz arama çalışmaları ve yer altındaki bir boşluğun üzerindeki zeminin çökmesiyle ilişkilendirir. Olayın tamamı kamuya açık kayıtlarda tutarlı biçimde belgelenmemiştir.", "Iň giňden kabul edilen düşündiriş krateri Sowet döwründäki gaz gözlegleri we ýerasty boşlugyň üstündäki ýeriň çökmegi bilen baglanyşdyrýar. Wakanyň doly taryhy açyk çeşmelerde birmeňzeş beýan edilmeýär.", "Наиболее распространённое объяснение связывает кратер с газоразведкой советского периода и обрушением грунта над подземной полостью. Событие в целом недостаточно последовательно документировано в открытых источниках."),
        "03 · WHEN DID IT FORM?" to Triple("03 · NE ZAMAN OLUŞTU?", "03 · HAÇAN DÖREDI?", "03 · КОГДА ОН ОБРАЗОВАЛСЯ?"),
        "Accounts cite both 1963 and 1971. A Landsat image confirms the crater existed by 25 October 1972, but does not establish its exact formation date." to Triple("Bazı anlatımlarda 1963, bazılarında 1971 yılı verilir. Bir Landsat görüntüsü kraterin 25 Ekim 1972'de zaten var olduğunu doğrular; ancak kesin oluşum tarihini belirlemez.", "Käbir çeşmelerde 1963-nji ýyl, beýlekilerde 1971-nji ýyl görkezilýär. Landsat şekili krateriň 1972-nji ýylyň 25-nji oktýabryna çenli bardygyny tassyklaýar, ýöne onuň anyk döredilen senesini görkezmeýär.", "В источниках упоминаются 1963 и 1971 годы. Снимок Landsat подтверждает, что кратер существовал к 25 октября 1972 года, но не устанавливает точную дату его образования."),
        "04 · WHEN DID THE FIRE START?" to Triple("04 · YANGIN NE ZAMAN BAŞLADI?", "04 · OT HAÇAN BAŞLADY?", "04 · КОГДА НАЧАЛСЯ ПОЖАР?"),
        "A 2026 satellite study found no clear sign of lasting fire in an image from 20 September 1987 and signs of burning in an image from 27 February 1988. This bounds the start of the long-lasting fire; it does not identify an exact day." to Triple("2026 tarihli bir uydu araştırması, 20 Eylül 1987 tarihli görüntüde kalıcı yangına dair açık bir işaret bulmadı; 27 Şubat 1988 tarihli görüntüde ise yanma belirtileri tespit etti. Bu, uzun süreli yangının başlangıcını bir zaman aralığına yerleştirir; kesin günü belirlemez.", "2026-njy ýyldaky hemra barlagynda 1987-nji ýylyň 20-nji sentýabryndaky şekilde dowamly ýangynyň anyk alamaty tapylmady, 1988-nji ýylyň 27-nji fewralyndaky şekilde bolsa ýanma alamatlary görüldi. Bu maglumat uzak wagtlap dowam eden ýangynyň başlan wagtyny çäklendirýär, ýöne anyk gününi görkezmeýär.", "Исследование спутниковых данных 2026 года не обнаружило явных признаков длительного горения на снимке от 20 сентября 1987 года, но выявило признаки горения на снимке от 27 февраля 1988 года. Это позволяет ограничить период начала продолжительного пожара, но не определить точный день."),
        "05 · WHAT HAVE SATELLITES FOUND?" to Triple("05 · UYDULAR NE BULDU?", "05 · HEMRALAR NÄME TAPDY?", "05 · ЧТО ОБНАРУЖИЛИ СПУТНИКИ?"),
        "A 2026 study identified 44 methane plumes between 2020 and 2025. Estimated release rates for those observed plumes were about 1–3 tonnes per hour. A plume is gas carried by wind, not a direct image of the underground reservoir." to Triple("2026 tarihli bir araştırma, 2020–2025 arasında 44 metan bulutu belirledi. Gözlemlenen bu bulutlar için tahmini salım hızı saatte yaklaşık 1–3 tondu. Bulut, rüzgârla taşınan gazdır; yer altındaki rezervuarın doğrudan görüntüsü değildir.", "2026-njy ýyldaky barlag 2020–2025-nji ýyllar aralygynda 44 sany metan buludyny ýüze çykardy. Şol bulutlar üçin çaklanan zyňyndy tizligi sagatda takmynan 1–3 tonnady. Bulut ýel bilen daşalýan gazdyr, ýerasty gorunyň göni şekili däldir.", "Исследование 2026 года выявило 44 шлейфа метана в период с 2020 по 2025 год. Расчётная интенсивность выбросов для наблюдавшихся шлейфов составляла около 1–3 тонн в час. Шлейф — это газ, переносимый ветром, а не прямое изображение подземного резервуара."),
        "06 · METHANE ESTIMATE" to Triple("06 · METAN TAHMİNİ", "06 · METANYŇ ÇAKLAMASY", "06 · ОЦЕНКА ВЫБРОСОВ МЕТАНА"),
        "The study estimated about 71,000 ± 21,000 tonnes of methane released during 2020–2025. This is an estimate with uncertainty, not an exact count." to Triple("Araştırma, 2020–2025 döneminde yaklaşık 71.000 ± 21.000 ton metan salındığını tahmin etti. Bu, belirsizlik içeren bir tahmindir; kesin bir sayım değildir.", "Barlagda 2020–2025-nji ýyllarda takmynan 71 000 ± 21 000 tonna metanyň bölünip çykandygy çak edildi. Bu näbelliligi bolan çaklama, anyk hasap däldir.", "По оценке исследования, в 2020–2025 годах было выброшено около 71 000 ± 21 000 тонн метана. Это оценка с неопределённостью, а не точный подсчёт."),
        "07 · WHAT REMAINS UNKNOWN?" to Triple("07 · NELER BİLİNMİYOR?", "07 · NÄMELER NÄBELLIGINE GALÝAR?", "07 · ЧТО ОСТАЁТСЯ НЕИЗВЕСТНЫМ?"),
        "The exact collapse history, underground gas pathways, gas flow through each opening, and long-term outcome of gas-control efforts remain incompletely documented." to Triple("Çöküşün kesin geçmişi, yer altındaki gaz yolları, her açıklıktan geçen gaz akışı ve gaz kontrol çalışmalarının uzun vadeli sonucu yeterince belgelenmemiştir.", "Ýeriň çökmeginiň anyk taryhy, ýerasty gaz ýollary, her bir deşikden geçýän gaz akymy we gazy gözegçilikde saklamak boýunça işleriň uzak möhletli netijesi doly resmileşdirilmedik.", "Точная история обрушения, подземные пути газа, поток газа через каждое отверстие и долгосрочные результаты мер по контролю газа документированы не полностью."),
        "SCIENTIFIC LIMIT" to Triple("BİLİMSEL SINIRLAMA", "YLMY ÇÄKLENDIRME", "НАУЧНЫЕ ОГРАНИЧЕНИЯ"),
        "Controlling a gas crater is a specialist industrial problem. This guide is educational, not instructions for approaching or intervening at the crater." to Triple("Bir gaz kraterini kontrol etmek uzmanlık gerektiren endüstriyel bir konudur. Bu rehber bilgilendirme amaçlıdır; kratere yaklaşma veya müdahale etme talimatı değildir.", "Gaz kraterini gözegçilikde saklamak ýöriteleşdirilen senagat işidir. Bu gollanma bilim bermek üçin niýetlenendir, krateriň golaýyna barmak ýa-da oňa täsir etmek boýunça görkezme däldir.", "Контроль газового кратера — специализированная промышленная задача. Это справочный материал, а не инструкция по приближению к кратеру или вмешательству в него."),
        "OPEN 2026 SATELLITE STUDY  ↗" to Triple("2026 UYDU ARAŞTIRMASINI AÇ  ↗", "2026-NJY ÝYLDAKY HEMRA BARLAGYNY AÇ  ↗", "ОТКРЫТЬ СПУТНИКОВОЕ ИССЛЕДОВАНИЕ 2026 Г.  ↗"),
        "THE PROJECT" to Triple("PROJE", "TASLAMA", "ПРОЕКТ"),
        "An environmental observatory focused on the Darvaza gas crater and a geographic explorer for Turkmenistan." to Triple("Darvaza gaz kraterine odaklanan çevresel gözlemevi ve Türkmenistan için coğrafi keşif aracı.", "Derweze gaz kraterine gönükdirilen daşky gurşaw gözegçiligi we Türkmenistan üçin geografik gözleg guraly.", "Экологическая обсерватория, посвящённая газовому кратеру Дарваза, и географический атлас Туркменистана."),
        "PROJECT PRINCIPLE" to Triple("PROJE İLKESİ", "TASLAMANYŇ ESASY DÜZGÜNI", "ПРИНЦИП ПРОЕКТА"),
        "Discovery is not analysis. Satellite catalogue records identify available scenes; processing, quality control, uncertainty estimation and independent validation are needed before publishing environmental measurements." to Triple("Keşif, analiz demek değildir. Uydu kataloğu kayıtları mevcut görüntüleri belirler; çevresel ölçümleri yayımlamadan önce işleme, kalite kontrolü, belirsizlik tahmini ve bağımsız doğrulama gerekir.", "Gözleg seljeriş däldir. Hemra katalog ýazgylary elýeterli şekilleri görkezýär; daşky gurşaw ölçeglerini çap etmezden öň işlemek, hil gözegçiligi, näbelliligi bahalandyrmak we garaşsyz tassyklamak zerurdyr.", "Обнаружение данных — ещё не анализ. Записи спутникового каталога указывают доступные снимки; перед публикацией экологических измерений необходимы обработка, контроль качества, оценка неопределённости и независимая проверка."),
        "DATA CATALOGUE" to Triple("VERİ KATALOĞU", "MAGLUMAT KATALOGY", "КАТАЛОГ ДАННЫХ"),
        "The app reads the published manifest from Hugging Face with a GitHub raw fallback and caches the last successful response on the device." to Triple("Uygulama, yayımlanmış manifest dosyasını Hugging Face üzerinden okur; gerekirse GitHub raw kaynağına geçer ve son başarılı yanıtı cihazda saklar.", "Program çap edilen manifest faýlyny Hugging Face arkaly okaýar, zerur bolsa GitHub raw çeşmesine geçýär we iň soňky üstünlikli jogaby enjamda saklaýar.", "Приложение загружает опубликованный манифест с Hugging Face, при необходимости использует резервный источник GitHub raw и сохраняет последний успешный ответ на устройстве."),
        "OFFLINE BEHAVIOUR" to Triple("ÇEVRİMDIŞI ÇALIŞMA", "INTERNETSIZ IŞLEÝŞI", "РАБОТА БЕЗ ИНТЕРНЕТА"),
        "The last successfully downloaded catalogue remains available offline. Live maps and large raster datasets still require a network connection." to Triple("Başarıyla indirilen son katalog çevrimdışıyken kullanılabilir. Canlı haritalar ve büyük raster veri kümeleri için yine de internet bağlantısı gerekir.", "Iň soňky üstünlikli ýükläp alnan katalog internetsiz hem elýeterlidir. Janly kartalar we uly raster maglumat toplumlary üçin internet birikmesi gerek.", "Последний успешно загруженный каталог доступен без интернета. Для актуальных карт и больших растровых наборов данных по-прежнему требуется подключение к сети."),
        "SOURCE CODE" to Triple("KAYNAK KODU", "ÇEŞME KODY", "ИСХОДНЫЙ КОД"),
        "OPEN SOURCE REPOSITORY ↗" to Triple("KAYNAK KOD DEPOSUNU AÇ ↗", "ÇEŞME KODUNYŇ DEPOSYNY AÇ ↗", "ОТКРЫТЬ РЕПОЗИТОРИЙ ИСХОДНОГО КОДА ↗"),
        "FIELD LOCATION / WGS84" to Triple("SAHA KONUMU / WGS84", "MEÝDAN ÝERLEŞIŞI / WGS84", "МЕСТОПОЛОЖЕНИЕ / WGS84"),
        "Darvaza field map" to Triple("Darvaza saha haritası", "Derweze meýdan kartasy", "Карта района Дарваза"),
        "Explore the crater location on an interactive OpenStreetMap base map. The pin marks the project area; it is not a measurement layer." to Triple("Kraterin konumunu etkileşimli OpenStreetMap taban haritasında inceleyin. İşaretçi proje alanını gösterir; bir ölçüm katmanı değildir.", "Krateriň ýerleşýän ýerini interaktiw OpenStreetMap kartasynda öwreniň. Bellik taslama meýdanyny görkezýär; ölçeg gatlagy däldir.", "Изучите расположение кратера на интерактивной карте OpenStreetMap. Метка указывает район проекта, а не измерительный слой."),
        "MAP DATA & LIMITS" to Triple("HARİTA VERİSİ VE SINIRLAMALAR", "KARTA MAGLUMATLARY WE ÇÄKLENDIRMELER", "ДАННЫЕ КАРТЫ И ОГРАНИЧЕНИЯ"),
        "Base map © OpenStreetMap contributors. Internet access is required to load map tiles. The marker identifies the project location only; it is not a surveyed crater boundary and does not show live environmental measurements." to Triple("Altlık harita © OpenStreetMap katkıda bulunanları. Harita döşemelerini yüklemek için internet gerekir. İşaretçi yalnızca proje konumunu gösterir; ölçülmüş krater sınırı değildir ve canlı çevresel ölçümleri göstermez.", "Esasy karta © OpenStreetMap goşant goşanlar. Karta böleklerini ýüklemek üçin internet gerek. Bellik diňe taslamanyň ýerleşýän ýerini görkezýär; ölçenen krater araçägi däldir we janly daşky gurşaw ölçeglerini görkezmeýär.", "Базовая карта © участники OpenStreetMap. Для загрузки фрагментов карты требуется интернет. Метка указывает только местоположение проекта; она не является измеренной границей кратера и не показывает текущие экологические измерения."),
        "OPEN FULL INTERACTIVE EXPLORER" to Triple("TAM ETKİLEŞİMLİ KEŞİF ARACINI AÇ", "DOLY INTERAKTIW GÖZLEGI AÇ", "ОТКРЫТЬ ПОЛНЫЙ ИНТЕРАКТИВНЫЙ АТЛАС"),
        "Not synced" to Triple("Eşitlenmedi", "Sinhronlaşmady", "Не синхронизировано"),
        "STALE CATALOGUE SNAPSHOT" to Triple("ESKİ KATALOG KAYDI", "KÖNE KATALOG ÝAZGYSY", "УСТАРЕВШИЙ СНИМОК КАТАЛОГА"),
        "SAMPLE DATASET" to Triple("ÖRNEK VERİ SETİ", "MYSAL MAGLUMAT TOPLUMY", "ТЕСТОВЫЙ НАБОР ДАННЫХ"),
        "The published catalogue snapshot is" to Triple("Yayımlanan katalog kaydı", "Çap edilen katalog ýazgysy", "Опубликованный снимок каталога"),
        "days old. Metrics describe that snapshot, not live conditions." to Triple("günlük. Ölçümler canlı koşulları değil, bu kaydı gösterir.", "gün köne. Görkezijiler häzirki ýagdaýy däl-de, şol ýazgyny görkezýär.", "дн. Метрики описывают этот снимок, а не текущие условия."),
        "This manifest is marked as sample data. Do not interpret its values as current observations." to Triple("Bu manifest örnek veri olarak işaretlenmiş. Değerleri güncel gözlem olarak yorumlamayın.", "Bu manifest mysal maglumatlary hökmünde bellenen. Sanlary häzirki gözegçilik hökmünde kabul etmäň.", "Этот манифест помечен как тестовый набор. Не считайте его значения текущими наблюдениями."),
        "This catalogue snapshot is older than 7 days; metrics are not live." to Triple("Bu katalog kaydı 7 günden eski; ölçümler canlı değildir.", "Bu katalog ýazgysy 7 günden köne; görkezijiler janly maglumat däldir.", "Снимку каталога более 7 дней; показатели не являются текущими."),
        "This manifest is marked as sample data. Do not interpret its values as current observations." to Triple("Bu manifest örnek veri olarak işaretlenmiş. Değerlerini güncel gözlemler olarak yorumlamayın.", "Bu manifest mysal maglumatlary hökmünde bellenen. Sanlaryny häzirki gözegçilik hökmünde düşündirmäň.", "Этот манифест помечен как тестовый набор. Не интерпретируйте его значения как текущие наблюдения."),
        "The downloaded catalogue could not be parsed. The previous cached snapshot is preserved." to Triple("İndirilen katalog çözümlenemedi. Önceki önbellek kaydı korundu.", "Ýüklenen katalogy okap bolmady. Öňki keşlenen maglumat saklandy.", "Не удалось обработать загруженный каталог. Предыдущий сохранённый снимок сохранён."),
        "This catalogue snapshot is older than 7 days; metrics are not live." to Triple("Bu katalog kaydı 7 günden eski; ölçümler canlı değildir.", "Bu katalog ýazgysy 7 günden köne; görkezijiler häzirki däl.", "Снимку каталога более 7 дней; показатели не являются текущими."),
        "Published project manifest loaded successfully." to Triple("Yayımlanan proje manifesti başarıyla yüklendi.", "Çap edilen taslama manifesti üstünlikli ýüklenildi.", "Манифест опубликованного проекта успешно загружен."),
        "No source metadata is available in this catalogue snapshot." to Triple("Bu katalog kaydında kaynak metaverisi bulunmuyor.", "Bu katalog ýazgysynda çeşme metamaglumaty ýok.", "В этом снимке каталога отсутствуют метаданные об источниках."),

        "PUBLISHED DATA SOURCES" to Triple("YAYIMLANAN VERİ KAYNAKLARI", "ÇAP EDILEN MAGLUMAT ÇEŞMELERI", "ОПУБЛИКОВАННЫЕ ИСТОЧНИКИ ДАННЫХ"),
        "No source metadata is available in this catalogue snapshot." to Triple("Bu katalog kaydında kaynak metaverisi yok.", "Bu katalog ýazgysynda çeşme metamaglumaty ýok.", "В этом снимке каталога нет метаданных об источниках."),
        "PUBLISHED RASTER PREVIEWS" to Triple("YAYIMLANAN RASTER ÖNİZLEMELERİ", "ÇAP EDILEN RASTER DESLAPKY ŞEKILLERI", "ОПУБЛИКОВАННЫЕ РАСТРОВЫЕ ПРЕВЬЮ"),
        "These are published analysis images, not live map overlays. Open a preview for its method and scientific limitations." to Triple("Bunlar canlı harita katmanları değil, yayımlanmış analiz görüntüleridir. Yöntem ve bilimsel sınırlamalar için önizlemeyi açın.", "Bular janly karta gatlaklary däl-de, çap edilen seljeriş şekilleridir. Usuly we ylmy çäkleri görmek üçin açyň.", "Это опубликованные изображения анализа, а не живые слои карты. Откройте превью, чтобы узнать метод и научные ограничения."),
        "DATA CATALOGUE" to Triple("VERİ KATALOĞU", "MAGLUMAT KATALOGY", "КАТАЛОГ ДАННЫХ"),
        "OFFLINE BEHAVIOUR" to Triple("ÇEVRİMDIŞI ÇALIŞMA", "INTERNETSIZ IŞLEÝŞI", "РАБОТА БЕЗ СЕТИ"),
        "PROJECT PRINCIPLE" to Triple("PROJE İLKESİ", "TASLAMA ÝÖRELGESI", "ПРИНЦИП ПРОЕКТА"),
        "PUBLISHED CATALOGUE CONNECTED" to Triple("YAYIMLANAN KATALOĞA BAĞLANDI", "ÇAP EDILEN KATALOG BILEN BIRIKDIRILDI", "ПОДКЛЮЧЕНО К ОПУБЛИКОВАННОМУ КАТАЛОГУ"),
        "CATALOGUE SNAPSHOT" to Triple("KATALOG KAYDI", "KATALOG ÝAZGYSY", "СНИМОК КАТАЛОГА"),
        "STALE CATALOGUE SNAPSHOT" to Triple("ESKİ KATALOG KAYDI", "KÖNE KATALOG ÝAZGYSY", "УСТАРЕВШИЙ СНИМОК КАТАЛОГА"),
        "SAMPLE DATASET" to Triple("ÖRNEK VERİ SETİ", "MYSAL MAGLUMAT TOPLUMY", "ТЕСТОВЫЙ НАБОР ДАННЫХ"),
        "OBSERVATORY SNAPSHOT" to Triple("GÖZLEMEVİ VERİ ÖZETİ", "GÖZEGÇILIK MAGLUMATLARY", "СВОДКА ДАННЫХ ОБСЕРВАТORIÝASY"),
        "PUBLISHED DATA SOURCES" to Triple("YAYIMLANAN VERİ KAYNAKLARI", "ÇAP EDILEN MAGLUMAT ÇEŞMELERI", "ОПУБЛИКОВАННЫЕ ИСТОЧНИКИ ДАННЫХ"),
        "FIELD LOCATION / WGS84" to Triple("SAHA KONUMU / WGS84", "MEÝDAN ÝERLEŞIŞI / WGS84", "МЕСТОПОЛОЖЕНИЕ / WGS84"),
        "MAP DATA & LIMITS" to Triple("HARİTA VERİSİ VE SINIRLAR", "KARTA MAGLUMATLARY WE ÇÄKLERI", "ДАННЫЕ КАРТЫ И ОГРАНИЧЕНИЯ"),
        "MAP LAYER / DATA VIEW" to Triple("HARİTA KATMANI / VERİ GÖRÜNÜMÜ", "KARTA GATLAŇY / MAGLUMAT GÖRNÜŞI", "СЛОЙ КАРТЫ / ПРОСМОТР ДАННЫХ"),
        "EVIDENCE STATUS" to Triple("KANIT DURUMU", "SUBUTNAMANYŇ ÝAGDAÝY", "СТАТУС ДОКАЗАТЕЛЬСТВ"),
        "SCIENTIFIC LIMIT" to Triple("BİLİMSEL SINIR", "YLMA TAÝDAN ÇÄK", "НАУЧНОЕ ОГРАНИЧЕНИЕ"),
        "No matching geography topic." to Triple("Eşleşen coğrafya konusu bulunamadı.", "Gabat gelýän geografik tema tapylmady.", "Подходящая географическая тема не найдена."),
        "Connect to the internet to load the published catalogue." to Triple("Yayımlanan kataloğu yüklemek için internete bağlanın.", "Çap edilen katalogy ýüklemek üçin internete birigiň.", "Подключитесь к интернету, чтобы загрузить опубликованный каталог."),
        "Could not reach the published catalogue. The last saved snapshot is kept on this device." to Triple("Yayımlanan kataloğa ulaşılamadı. Son kaydedilen kopya bu cihazda tutuluyor.", "Çap edilen kataloga birikmek başartmady. Iň soňky saklanan nusga şu enjamda galýar.", "Не удалось подключиться к опубликованному каталогу. Последняя сохранённая копия остаётся на этом устройстве."),
        "Unknown source" to Triple("Bilinmeyen kaynak", "Näbelli çeşme", "Неизвестный источник"),
        "Esri World Hillshade · multi-source" to Triple("Esri World Hillshade · çok kaynaklı", "Esri World Hillshade · köp çeşmeli", "Esri World Hillshade · несколько источников"),
        "Landsat 8/9 · NDVI · 30 m" to Triple("Landsat 8/9 · NDVI · 30 m çözünürlüklü görüntüler", "Landsat 8/9 · NDVI · 30 m ölçegli şekiller", "Landsat 8/9 · NDVI · изображения с разрешением 30 м"),
        "OpenStreetMap contributors · ODbL" to Triple("OpenStreetMap katkıcıları · ODbL", "OpenStreetMap goşant goşanlar · ODbL", "Участники OpenStreetMap · ODbL"),
        "JRC Global Surface Water · 1984–2024; WHYMAP" to Triple("JRC Global Surface Water · 1984–2024; WHYMAP yeraltı suyu haritaları", "JRC Global Surface Water · 1984–2024; WHYMAP ýerasty suw kartalary", "JRC Global Surface Water · 1984–2024; карты подземных вод WHYMAP"),
        "ESA WorldCover · 10 m · 2021" to Triple("ESA WorldCover · 10 m · 2021 arazi örtüsü ürünü", "ESA WorldCover · 10 m · 2021 ýer örtügi önümi", "ESA WorldCover · 10 м · продукт классификации земного покрова за 2021 год"),
        "GEM Global Active Faults · Macrostrat" to Triple("GEM Global Active Faults · Macrostrat jeolojik birim ve fay verileri", "GEM Global Active Faults · Macrostrat geologik gatlaklar we jaýryk maglumatlary", "GEM Global Active Faults · Macrostrat — данные о геологических единицах и разломах"),
        "Copernicus DEM GLO-30; GLO-90 fallback" to Triple("Copernicus DEM GLO-30; GLO-90 yedek", "Copernicus DEM GLO-30; GLO-90 ätiýaçlyk", "Copernicus DEM GLO-30; резерв GLO-90"),
        "JRC Global Surface Water · 1984–2024" to Triple("JRC Global Surface Water · 1984–2024 tarihsel su verileri", "JRC Global Surface Water · 1984–2024 taryhy suw maglumatlary", "JRC Global Surface Water · исторические данные о воде за 1984–2024 годы"),
        "NASA GPM IMERG · ERA5-Land" to Triple("NASA GPM IMERG · ERA5-Land yağış ve iklim veri setleri", "NASA GPM IMERG · ERA5-Land ygalyň we klimatyň maglumat toplumlary", "NASA GPM IMERG · ERA5-Land — наборы данных об осадках и климате"),
        "Landsat 8/9 · NDVI, NDMI, MNDWI and LST" to Triple("Landsat 8/9 · NDVI, NDMI, MNDWI ve LST", "Landsat 8/9 · NDVI, NDMI, MNDWI we LST", "Landsat 8/9 · NDVI, NDMI, MNDWI и LST"),
        "Landsat ST_B10 · 30 m" to Triple("Landsat ST_B10 · 30 m termal bant", "Landsat ST_B10 · 30 m ýylylyk zolagy", "Landsat ST_B10 · тепловой канал, 30 м"),
        "Landsat · Sentinel-1 · Sentinel-2 · VIIRS / MODIS" to Triple("Landsat · Sentinel-1 · Sentinel-2 · VIIRS / MODIS uydu gözlem sistemleri", "Landsat · Sentinel-1 · Sentinel-2 · VIIRS / MODIS hemra gözegçilik ulgamlary", "Landsat · Sentinel-1 · Sentinel-2 · VIIRS / MODIS — спутниковые системы наблюдения"),
        "LANDSAT 8 · NDVI · 26 OCT 2026" to Triple("LANDSAT 8 · NDVI · 26 EKİM 2026", "LANDSAT 8 · NDVI · 2026-njy ýylyň 26-njy oktýabry", "LANDSAT 8 · NDVI · 26 ОКТ 2026"),
        "LANDSAT 8 · MNDWI · 26 OCT 2026" to Triple("LANDSAT 8 · MNDWI · 26 EKİM 2026", "LANDSAT 8 · MNDWI · 2026-njy ýylyň 26-njy oktýabry", "LANDSAT 8 · MNDWI · 26 ОКТ 2026"),
        "LANDSAT DATE-PAIR · NDVI COMPARISON" to Triple("LANDSAT TARİH ÇİFTİ · NDVI KARŞILAŞTIRMASI", "LANDSAT SENE JÜBÜTI · NDVI DEŇEŞDIRMESI", "ПАРА ДАТ LANDSAT · СРАВНЕНИЕ NDVI"),
        "LANDSAT 8 · SURFACE TEMPERATURE" to Triple("LANDSAT 8 · YÜZEY SICAKLIĞI", "LANDSAT 8 · ÝER ÜSTÜNIŇ TEMPERATURASY", "LANDSAT 8 · ТЕМПЕРАТУРА ПОВЕРХНОСТИ"),
        "SENTINEL-2 · CANDIDATE PREVIEW · NOT A VALIDATED BOUNDARY" to Triple("SENTINEL-2 · ADAY ÖNİZLEMESİ · DOĞRULANMIŞ SINIR DEĞİL", "SENTINEL-2 · DESLAPKY ŞEKIL · TASSYKLANYLAN ARAÇÄK DÄL", "SENTINEL-2 · ПРЕДВАРИТЕЛЬНОЕ ПРЕВЬЮ · НЕ ПРОВЕРЕННАЯ ГРАНИЦА"),

        "What is known, what satellites have measured, and what remains uncertain." to Triple("Bilinenler, uyduların ölçtükleri ve belirsiz kalan noktalar.", "Belli zatlar, hemralaryň ölçän maglumatlary we näbelliligini saklaýan meseleler.", "Что известно, что измерили спутники и что остаётся неопределённым."),
        "A large gas crater in Turkmenistan's Karakum Desert. Natural gas reaches the surface and burns. It is not a volcano. Published descriptions give approximate dimensions of 60–70 metres wide and about 30 metres deep; these are not a new survey." to Triple("Türkmenistan'ın Karakum Çölü'nde büyük bir gaz krateridir. Doğal gaz yüzeye ulaşır ve yanar. Volkan değildir. Yayımlanmış açıklamalarda yaklaşık 60–70 metre genişlik ve 30 metre derinlik verilir; bunlar yeni bir ölçüm değildir.", "Türkmenistanyň Garagum çölündäki uly gaz krateridir. Tebigy gaz ýeriň ýüzüne çykyp ýanýar. Bu wulkan däldir. Çap edilen maglumatlarda ini takmynan 60–70 metr, çuňlugy 30 metr diýilýär; bu täze ölçeg däldir.", "Крупный газовый кратер в пустыне Каракумы в Туркменистане. Природный газ выходит на поверхность и горит. Это не вулкан. В опубликованных описаниях указаны примерные размеры: 60–70 м в ширину и около 30 м в глубину; это не новые измерения."),
        "The best-known explanation links the crater to Soviet-era gas exploration and a ground collapse above an underground cavity. The full event is not documented consistently in public records." to Triple("En bilinen açıklama, krateri Sovyet dönemindeki gaz aramaları ve yeraltındaki bir boşluğun üzerindeki zeminin çökmesiyle ilişkilendirir. Olayın tamamı kamu kayıtlarında tutarlı biçimde belgelenmemiştir.", "Iň köp agzalýan düşündiriş krateri sowet döwründäki gaz gözlegleri we ýerasty boşlugyň üstündäki ýeriň çökmegi bilen baglanyşdyrýar. Wakanyň ähli jikme-jiklikleri açyk çeşmelerde birmeňzeş dokumentleşdirilmedik.", "Наиболее известное объяснение связывает кратер с газоразведкой советского периода и обрушением грунта над подземной полостью. Полная история события непоследовательно отражена в открытых источниках."),
        "Accounts cite both 1963 and 1971. A Landsat image confirms the crater existed by 25 October 1972, but does not establish its exact formation date." to Triple("Bazı kaynaklar 1963, bazıları 1971 yılını belirtir. Landsat görüntüsü kraterin 25 Ekim 1972'de zaten var olduğunu doğrular; ancak kesin oluşum tarihini belirlemez.", "Käbir çeşmelerde 1963, beýlekilerde 1971-nji ýyl görkezilýär. Landsat şekili krateriň 1972-nji ýylyň 25-nji oktýabryna çenli bardygyny tassyklaýar, ýöne onuň anyk emele gelen senesini görkezmeýär.", "В источниках упоминаются 1963 и 1971 годы. Снимок Landsat подтверждает, что кратер существовал к 25 октября 1972 года, но не устанавливает точную дату его образования."),
        "A 2026 satellite study found no clear sign of lasting fire in an image from 20 September 1987 and signs of burning in an image from 27 February 1988. This bounds the start of the long-lasting fire; it does not identify an exact day." to Triple("2026 tarihli uydu çalışması, 20 Eylül 1987 görüntüsünde kalıcı yangına dair açık işaret bulmadı; 27 Şubat 1988 görüntüsünde ise yanma belirtileri tespit etti. Bu, uzun süreli yangının başlangıcını bir zaman aralığına yerleştirir; kesin günü belirlemez.", "2026-njy ýyldaky hemra barlagy 1987-nji ýylyň 20-nji sentýabryndaky şekilde dowamly ýangynyň anyk alamatlaryny tapmady, 1988-nji ýylyň 27-nji fewralyndaky şekilde bolsa ýanma alamatlaryny gördi. Bu uzak wagtlap dowam eden ýangynyň başlanýan döwrüni çäklendirýär, ýöne anyk gününi görkezmeýär.", "Спутниковое исследование 2026 года не обнаружило явных признаков устойчивого горения на снимке от 20 сентября 1987 года, но выявило признаки горения на снимке от 27 февраля 1988 года. Это ограничивает период начала длительного пожара, но не определяет точный день."),
        "A 2026 study identified 44 methane plumes between 2020 and 2025. Estimated release rates for those observed plumes were about 1–3 tonnes per hour. A plume is gas carried by wind, not a direct image of the underground reservoir." to Triple("2026 tarihli bir çalışma, 2020–2025 arasında 44 metan bulutu belirledi. Gözlenen bu bulutlar için tahmini salım hızları saatte yaklaşık 1–3 tondu. Bulut, rüzgârla taşınan gazdır; yeraltı rezervuarının doğrudan görüntüsü değildir.", "2026-njy ýyldaky barlag 2020–2025-nji ýyllar aralygynda 44 metan buludyny anyklady. Şol bulutlar üçin bahalandyrylan çykaryş tizligi sagatda takmynan 1–3 tonna boldy. Bulut ýel bilen göterilýän gazdyr, ýerasty gorunyň göni şekili däldir.", "Исследование 2026 года выявило 44 шлейфа метана в период с 2020 по 2025 год. Оценочная скорость выброса для наблюдавшихся шлейфов составляла около 1–3 тонн в час. Шлейф — это газ, переносимый ветром, а не прямое изображение подземного резервуара."),
        "The study estimated about 71,000 ± 21,000 tonnes of methane released during 2020–2025. This is an estimate with uncertainty, not an exact count." to Triple("Çalışma, 2020–2025 döneminde yaklaşık 71.000 ± 21.000 ton metan salındığını tahmin etti. Bu, belirsizlik içeren bir tahmindir; kesin bir sayım değildir.", "Barlag 2020–2025-nji ýyllarda takmynan 71 000 ± 21 000 tonna metanyň çykandygyny çaklady. Bu näbelliligi bolan bahalandyrmadyr, takyk san däldir.", "Исследование оценило выброс метана в 71 000 ± 21 000 тонн за 2020–2025 годы. Это оценка с неопределённостью, а не точный подсчёт."),
        "The exact collapse history, underground gas pathways, gas flow through each opening, and long-term outcome of gas-control efforts remain incompletely documented." to Triple("Çöküşün kesin geçmişi, yeraltı gaz yolları, her açıklıktan geçen gaz akışı ve gaz kontrol çalışmalarının uzun vadeli sonucu tam olarak belgelenmemiştir.", "Ýeriň çökmeginiň anyk taryhy, ýerasty gaz ýollary, her bir deşikden geçýän gaz akymy we gazy gözegçilikde saklamak işleriniň uzak möhletli netijesi doly dokumentleşdirilmedik.", "Точная история обрушения, подземные пути газа, поток через каждое отверстие и долгосрочные результаты мер по контролю газа документированы не полностью."),
        "Controlling a gas crater is a specialist industrial problem. This guide is educational, not instructions for approaching or intervening at the crater." to Triple("Gaz kraterini kontrol etmek uzmanlık gerektiren endüstriyel bir konudur. Bu rehber eğitimseldir; kratere yaklaşma veya müdahale talimatı değildir.", "Gaz kraterini gözegçilikde saklamak ýörite hünärmenleriň senagat meselesidir. Bu gollanma bilim bermek üçin niýetlenendir, krateriň golaýyna barmak ýa-da oňa täsir etmek boýunça görkezme däldir.", "Контроль газового кратера — специализированная промышленная задача. Это образовательный справочник, а не инструкция по приближению к кратеру или вмешательству в него."),

        "Hillshade uses light and shadow to reveal the shape of terrain. It helps identify ridges, valleys and broad landforms." to Triple("Hillshade, arazinin şeklini ışık ve gölgeyle gösterir. Sırtları, vadileri ve geniş yer şekillerini belirlemeye yardımcı olur.", "Ýagtylyk we kölege arkaly relýefiň görnüşini görkezýär. Gerişleri, jülgeleri we giň ýer şekillerini anyklamaga kömek edýär.", "Отмывка рельефа показывает форму местности с помощью света и тени. Она помогает выявлять хребты, долины и крупные формы рельефа."),
        "Hillshade is not an elevation-value map. A dark pixel does not automatically mean low elevation." to Triple("Hillshade bir yükseklik değer haritası değildir. Koyu bir piksel otomatik olarak alçak rakım anlamına gelmez.", "Hillshade beýiklik sanlarynyň kartasy däldir. Garaňky piksel hökmany suratda pes beýikligi aňlatmaýar.", "Отмывка рельефа не является картой абсолютных высот. Тёмный пиксель не обязательно означает низкую высоту."),
        "NDVI compares red and near-infrared reflectance to describe vegetation greenness. Higher values often indicate denser green vegetation." to Triple("NDVI, bitki örtüğünün yeşilliğini tanımlamak için kırmızı ve yakın kızılötesi yansımayı karşılaştırır. Yüksek değerler çoğu zaman daha yoğun yeşil bitki örtüğünü gösterir.", "NDVI ösümlikleriň ýaşyllygyny häsiýetlendirmek üçin gyzyl we ýakyn infragyzyl şöhlelenmäni deňeşdirýär. Ýokary bahalar köplenç has gür ýaşyl ösümlikleri görkezýär.", "NDVI сопоставляет отражение красного и ближнего инфракрасного диапазонов для оценки зелёности растительности. Более высокие значения часто указывают на более густую зелёную растительность."),
        "NDVI is not a direct desertification measurement. Season, soil, water, cloud and sensor differences affect the signal." to Triple("NDVI doğrudan çölleşme ölçümü değildir. Mevsim, toprak, su, bulut ve sensör farklılıkları sinyali etkiler.", "NDVI çölleşmäniň göni ölçegi däldir. Möwsüm, toprak, suw, bulutlar we datçikleriň tapawudy görkezijä täsir edýär.", "NDVI не является прямым измерением опустынивания. На сигнал влияют сезон, почва, вода, облачность и различия датчиков."),
        "Mapped river and canal lines provide geographic context for the Amu Darya, Murgap, Tejen and connected water networks." to Triple("Haritalanmış nehir ve kanal çizgileri Amu Derya, Murgap, Tejen ve bağlantılı su ağları için coğrafi bağlam sağlar.", "Kartalaşdyrylan derýa we kanal çyzyklary Amyderýa, Murgap, Tejen hem-de olara birikýän suw ulgamlary barada geografik maglumat berýär.", "Картированные линии рек и каналов дают географический контекст для Амударьи, Мургаба, Теджена и связанных водных сетей."),
        "Mapped lines are not live water-flow measurements and may be incomplete or outdated." to Triple("Haritalanmış çizgiler canlı su akışı ölçümleri değildir; eksik veya güncelliğini yitirmiş olabilir.", "Kartadaky çyzyklar suw akymynyň häzirki ölçegleri däldir; olar doly däl ýa-da könelen bolup biler.", "Картированные линии не являются измерениями текущего расхода воды и могут быть неполными или устаревшими."),
        "Surface-water occurrence shows where water was detected over a long historical record. Groundwater basin maps add regional hydrogeological context." to Triple("Yüzey suyu görülme sıklığı, uzun tarihsel kayıt boyunca suyun nerelerde tespit edildiğini gösterir. Yeraltı suyu havza haritaları bölgesel hidrojeolojik bağlam sağlar.", "Ýerüsti suwlaryň duş gelşi uzak taryhy döwürde suwuň nirede anyklanandygyny görkezýär. Ýerasty suw basseýnleriniň kartalary sebitleýin gidrogeologik maglumat berýär.", "Частота появления поверхностной воды показывает, где вода обнаруживалась за длительный исторический период. Карты подземных бассейнов дают региональный гидрогеологический контекст."),
        "Historical occurrence is not today's water level. Regional groundwater maps do not measure local well depth." to Triple("Tarihsel görülme, bugünkü su seviyesi değildir. Bölgesel yeraltı suyu haritaları yerel kuyu derinliğini ölçmez.", "Taryhy duş gelme häzirki suw derejesi däldir. Sebitleýin ýerasty suw kartalary ýerli guýynyň çuňlugyny ölçemeýär.", "Историческая встречаемость не отражает сегодняшний уровень воды. Региональные карты подземных вод не измеряют глубину местных колодцев."),
        "Land-cover classes distinguish broad surface types such as trees, grassland, cropland, built-up areas, bare ground and water." to Triple("Arazi örtüsü sınıfları ağaçlık, otlak, tarım alanı, yerleşim, çıplak zemin ve su gibi geniş yüzey türlerini ayırt eder.", "Ýer örtüginiň toparlary tokaý, otluk, ekin meýdanlary, gurlan ýerler, açyk toprak we suw ýaly görnüşleri tapawutlandyrýar.", "Классы земного покрова различают основные типы поверхности: леса, луга, сельхозугодья, застройку, открытый грунт и воду."),
        "This is a 2021 reference product, not a live land-cover map. Classification errors are possible." to Triple("Bu, canlı arazi örtüsü haritası değil, 2021 referans ürünüdür. Sınıflandırma hataları olabilir.", "Bu 2021-nji ýylyň salgylanma önümidir, häzirki ýer örtüginiň kartasy däldir. Toparlamakda ýalňyşlyklar bolup biler.", "Это эталонный продукт 2021 года, а не актуальная карта земного покрова. Возможны ошибки классификации."),
        "Geological layers provide regional context about mapped rock units and known fault traces." to Triple("Jeoloji katmanları, haritalanmış kaya birimleri ve bilinen fay izleri hakkında bölgesel bağlam sağlar.", "Geologik gatlaklar kartalaşdyrylan dag jynslary we belli jaýryk yzlary barada sebitleýin maglumat berýär.", "Геологические слои дают региональный контекст о картированных породах и известных следах разломов."),
        "The fault layer is not a complete geological map and cannot forecast earthquakes. Map scales vary by location." to Triple("Fay katmanı eksiksiz bir jeoloji haritası değildir ve depremleri tahmin edemez. Harita ölçekleri konuma göre değişir.", "Jaýryk gatlagy doly geologik karta däldir we ýer titremelerini öňünden aýdyp bilmeýär. Kartanyň masştaby ýere görä üýtgeýär.", "Слой разломов не является полной геологической картой и не позволяет прогнозировать землетрясения. Масштаб карт различается по местоположению."),
        "A digital elevation model can reveal regional relief and the contrast between the Karakum lowlands and mountain regions." to Triple("Sayısal yükseklik modeli, bölgesel rölyefi ve Karakum alçak alanlarıyla dağlık bölgeler arasındaki farkı gösterebilir.", "Sanly beýiklik modeli sebitleýin relýefi we Garagum peslikleri bilen daglyk sebitleriň arasyndaky tapawudy görkezip biler.", "Цифровая модель высот показывает региональный рельеф и различия между низменностями Каракумов и горными районами."),
        "The national mesh is simplified. Copernicus DEM is a surface model, not a bare-earth engineering survey." to Triple("Ülke ölçeğindeki ağ sadeleştirilmiştir. Copernicus DEM çıplak zemin mühendislik ölçümü değil, yüzey modelidir.", "Ýurt boýunça tor ýönekeýleşdirilendir. Copernicus DEM arassa ýeriň inženerçilik ölçegi däl-de, üstki ýüz modelidir.", "Национальная сетка упрощена. Copernicus DEM — это модель поверхности, а не инженерная съёмка голой земли."),
        "Long-term surface-water records can help explore where the Caspian shoreline and coastal wetlands have changed." to Triple("Uzun dönemli yüzey suyu kayıtları, Hazar kıyı çizgisinin ve kıyı sulak alanlarının nerelerde değiştiğini incelemeye yardımcı olabilir.", "Uzak möhletli ýerüsti suw ýazgylary Hazar kenar çyzygynyň we kenar batgalyk ýerleriniň nirede üýtgändigini öwrenmäge kömek edip biler.", "Долгосрочные записи поверхностных вод помогают изучать изменения береговой линии Каспия и прибрежных водно-болотных угодий."),
        "This is not a survey-grade, dated shoreline-retreat measurement. Tides, seasonality and water-level changes matter." to Triple("Bu, ölçme hassasiyetinde ve tarihli bir kıyı gerilemesi ölçümü değildir. Gelgit, mevsimsellik ve su seviyesi değişimleri önemlidir.", "Bu ölçeg takyklygyndaky, senesi belli kenaryň çekilme ölçegi däldir. Suw joşguny, möwsüm we suw derejesiniň üýtgemegi möhümdir.", "Это не геодезическое измерение отступления берега с точной датой. Важны приливы, сезонность и изменения уровня воды."),
        "Satellite precipitation estimates and reanalysis provide a regional view of rainfall and climate variability." to Triple("Uydu yağış tahminleri ve yeniden analiz verileri, yağış ve iklim değişkenliğine bölgesel bakış sağlar.", "Hemra arkaly ygalyň bahalandyrmalary we gaýtadan seljeriş maglumatlary ýagyş hem-de howa üýtgeýjiligine sebitleýin garaýyş berýär.", "Спутниковые оценки осадков и реанализ дают региональное представление об осадках и климатической изменчивости."),
        "Reanalysis and satellite estimates are not the same as direct weather-station measurements." to Triple("Yeniden analiz ve uydu tahminleri, meteoroloji istasyonlarının doğrudan ölçümleriyle aynı değildir.", "Gaýtadan seljeriş we hemra bahalandyrmalary howa stansiýalarynyň göni ölçegleri bilen deň däldir.", "Реанализ и спутниковые оценки не равны прямым измерениям метеостанций."),
        "Before-and-after products can reveal spectral differences across dates when images are co-registered and comparable." to Triple("Önce-sonra ürünleri, görüntüler aynı koordinat sistemine hizalanıp karşılaştırılabilir olduğunda tarihler arasındaki spektral farkları ortaya çıkarabilir.", "Öňki we soňky önümler şekiller deňeşdirip boljak derejede bir koordinata gabat getirilende, seneleriň arasyndaky spektral tapawutlary görkezip biler.", "Продукты сравнения до и после выявляют спектральные различия между датами, если изображения совмещены и сопоставимы."),
        "A visual difference alone does not prove environmental change or its cause. Cloud and valid-pixel coverage matter." to Triple("Yalnızca görsel fark, çevresel değişimi veya nedenini kanıtlamaz. Bulut ve geçerli piksel kapsamı önemlidir.", "Diňe şekildäki tapawut daşky gurşawyň üýtgändigini ýa-da onuň sebäbini subut etmeýär. Bulut we dogry piksel örtügi möhümdir.", "Одно лишь визуальное различие не доказывает экологическое изменение или его причину. Важны облачность и доля пригодных пикселей."),
        "Thermal imagery estimates the temperature of the land surface and can show spatial patterns across a scene." to Triple("Termal görüntüler arazi yüzeyinin sıcaklığını tahmin eder ve sahne boyunca mekânsal örüntüleri gösterebilir.", "Ýylylyk şekilleri ýer üstüniň temperaturasyny bahalandyrýar we şekil boýunça giňişlik aýratynlyklaryny görkezip biler.", "Тепловые изображения оценивают температуру поверхности земли и показывают её пространственное распределение."),
        "Land-surface temperature is not air temperature and is not the temperature of the Darvaza fire." to Triple("Arazi yüzeyi sıcaklığı hava sıcaklığı değildir ve Darvaza ateşinin sıcaklığını göstermez.", "Ýer üstüniň temperaturasy howanyň temperaturasy däldir we Derweze odunyň temperaturasyny görkezmeýär.", "Температура поверхности земли — не температура воздуха и не температура огня Дарвазы."),
        "The project combines satellite observations, published raster products and a scientific field guide focused on the Darvaza gas crater." to Triple("Proje, Darvaza gaz kraterine odaklanan uydu gözlemlerini, yayımlanmış raster ürünlerini ve bilimsel saha rehberini birleştirir.", "Taslama Derweze gaz kraterine gönükdirilen hemra gözegçiliklerini, çap edilen raster önümlerini we ylmy meýdan gollanmasyny birleşdirýär.", "Проект объединяет спутниковые наблюдения, опубликованные растровые продукты и научный справочник по газовому кратеру Дарваза."),
        "Hotspot detections are not direct crater-temperature measurements. Candidate segmentation is not a validated crater boundary." to Triple("Sıcak nokta tespitleri krater sıcaklığının doğrudan ölçümü değildir. Aday segmentasyonu doğrulanmış krater sınırı değildir.", "Gyzgyn nokatlaryň anyklanylmagy krater temperaturasynyň göni ölçegi däldir. Deslapky segmentasiýa tassyklanan krater araçägi däldir.", "Обнаружение тепловых аномалий не является прямым измерением температуры кратера. Предварительная сегментация не является проверенной границей кратера."),

        "Topography & Relief" to Triple("Topoğrafya ve Yer Şekilleri", "Topografiýa we ýer üstü görnüşleri", "Топография и рельеф"),
        "Mountains, plateaus and plains" to Triple("Dağlar, platolar ve ovalar", "Daglar, tekizlikler we düzlükler", "Горы, плато и равнины"),
        "Vegetation & Desertification" to Triple("Bitki Örtüsü ve Çölleşme", "Ösümlik örtügi we çölleşme", "Растительность и опустынивание"),
        "Satellite vegetation conditions" to Triple("Uyduyla izlenen bitki örtüsü koşulları", "Hemra arkaly öwrenilýän ösümlik örtügi", "Состояние растительности по спутниковым данным"),
        "Rivers & Water Network" to Triple("Nehirler ve Su Ağı", "Derýalar we suw ulgamy", "Реки и водная сеть"),
        "Mapped rivers, canals and streams" to Triple("Haritalanmış nehirler, kanallar ve akarsular", "Kartada görkezilen derýalar, kanallar we akymlar", "Картографированные реки, каналы и ручьи"),
        "Groundwater & Surface Water" to Triple("Yeraltı ve Yüzey Suları", "Ýerasty we ýerüsti suwlar", "Подземные и поверхностные воды"),
        "Historical surface-water patterns" to Triple("Tarihsel yüzey suyu örüntüleri", "Taryhy ýerüsti suw görnüşleri", "Исторические закономерности поверхностных вод"),
        "Land Cover" to Triple("Arazi Örtüsü", "Ýer örtügi", "Земной покров"),
        "Satellite land-cover classes" to Triple("Uydu tabanlı arazi örtüsü sınıfları", "Hemra arkaly ýer örtüginiň toparlary", "Классы земного покрова по спутниковым данным"),
        "Geology & Fault Context" to Triple("Jeoloji ve Fay Bağlamı", "Geologiýa we jaýryk ulgamlary", "Геология и разломы"),
        "Geological units and mapped faults" to Triple("Jeolojik birimler ve haritalanmış faylar", "Geologik birlikler we kartalaşdyrylan jaýryklar", "Геологические структуры и картированные разломы"),
        "3D Elevation" to Triple("3B Yükseklik Modeli", "3D beýiklik modeli", "3D-модель высот"),
        "A sampled three-dimensional terrain model" to Triple("Örneklenmiş üç boyutlu arazi modeli", "Nusgalar esasynda gurlan üç ölçegli ýer modeli", "Выборочная трёхмерная модель рельефа"),
        "Caspian Coast" to Triple("Hazar Kıyısı", "Hazar deňziniň kenary", "Побережье Каспия"),
        "Historical coastal-water patterns" to Triple("Tarihsel kıyı suyu örüntüleri", "Kenarýakanyň taryhy suw görnüşleri", "Исторические изменения прибрежных вод"),
        "Climate & Precipitation" to Triple("İklim ve Yağış", "Howa we ygallar", "Климат и осадки"),
        "Regional climate patterns" to Triple("Bölgesel iklim örüntüleri", "Sebitleýin howa aýratynlyklary", "Региональные климатические закономерности"),
        "Geographic Change" to Triple("Coğrafi Değişim", "Geografik üýtgeşmeler", "Географические изменения"),
        "Compare satellite observations over time" to Triple("Uydu gözlemlerini zaman içinde karşılaştırın", "Hemra gözegçiliklerini wagt boýunça deňeşdiriň", "Сравнение спутниковых наблюдений во времени"),
        "Land Surface Temperature" to Triple("Yüzey Sıcaklığı", "Ýer üstüniň temperaturasy", "Температура поверхности земли"),
        "Daytime thermal patterns" to Triple("Gündüz termal örüntüleri", "Gündizki ýylylyk görnüşleri", "Дневные тепловые закономерности"),
        "Darvaza Crater Observatory" to Triple("Darvaza Krateri Gözlemevi", "Derweze krater gözegçilik merkezi", "Обсерватория кратера Дарваза"),
        "Satellite evidence around the gas crater" to Triple("Gaz krateri çevresindeki uydu kanıtları", "Gaz krateriniň töweregindäki hemra subutnamalary", "Спутниковые данные в районе газового кратера"),
        "PARTIAL" to Triple("KISMEN TAMAM", "BÖLEKLEÝIN", "ЧАСТИЧНО"),
        "PUBLISHED" to Triple("YAYIMLANDI", "ÇAP EDILDI", "ОПУБЛИКОВАНО"),
        "PROJECT CORE" to Triple("PROJENİN TEMELİ", "TASLAMANYŇ ESASY", "ЯДРО ПРОЕКТА"),

        "Unknown" to Triple("Bilinmiyor", "Näbelli", "Неизвестно"),
        "The published file did not contain an observation catalogue." to Triple("Yayımlanan dosyada gözlem kataloğu bulunmuyordu.", "Çap edilen faýlda gözegçilik katalogy ýokdy.", "Опубликованный файл не содержал каталога наблюдений."),
        "Published project manifest loaded successfully." to Triple("Yayımlanan proje manifesti başarıyla yüklendi.", "Çap edilen taslama manifesti üstünlikli ýüklendi.", "Манифест опубликованного проекта успешно загружен."),
        "The downloaded catalogue could not be parsed. The previous cached snapshot is preserved." to Triple("İndirilen katalog çözümlenemedi. Önceki önbellek kopyası korundu.", "Ýüklenen katalogy okap bolmady. Öňki keşlenen nusga saklandy.", "Не удалось обработать загруженный каталог. Предыдущая сохранённая копия оставлена без изменений.")
,
        "Topography & Relief" to Triple("Topografya ve Yer Şekilleri", "Ýer üstü relýefi", "Рельеф и формы поверхности"),
        "Mountains, plateaus and plains" to Triple("Dağlar, platolar ve ovalar", "Daglar, belentlikler we düzlükler", "Горы, плато и равнины"),
        "Esri World Hillshade · multi-source" to Triple("Esri Dünya Gölgelendirmesi · çoklu kaynak", "Esri World Hillshade · köp çeşmeli", "Esri World Hillshade · несколько источников"),
        "Hillshade uses light and shadow to reveal the shape of terrain. It helps identify ridges, valleys and broad landforms." to Triple("Tepe gölgelendirmesi, arazinin şeklini ışık ve gölgeyle gösterir. Sırtları, vadileri ve geniş yer şekillerini belirlemeye yardımcı olur.", "Ýer üstü kölegesi relýefiň görnüşini ýagtylyk we kölege arkaly görkezýär. Ol gerişleri, jülgeleri we giň ýer şekillerini kesgitlemäge kömek edýär.", "Отмывка рельефа показывает форму местности с помощью света и тени. Она помогает распознавать хребты, долины и крупные формы рельефа."),
        "Hillshade is not an elevation-value map. A dark pixel does not automatically mean low elevation." to Triple("Tepe gölgelendirmesi rakım değer haritası değildir. Koyu bir piksel otomatik olarak düşük rakım anlamına gelmez.", "Ýer üstü kölegesi beýiklik bahalarynyň kartasy däldir. Garaňky piksel hökmany suratda pes beýikligi aňlatmaýar.", "Отмывка рельефа — не карта высот. Тёмный пиксель не обязательно означает низкую высоту."),
        "PARTIAL" to Triple("KISMİ", "BÖLEKLEÝIN", "ЧАСТИЧНО"),
        "Vegetation & Desertification" to Triple("Bitki Örtüsü ve Çölleşme", "Ösümlik örtügi we çölleşme", "Растительность и опустынивание"),
        "Satellite vegetation conditions" to Triple("Uydu verileriyle bitki örtüsü koşulları", "Hemra arkaly ösümlik örtüginiň ýagdaýy", "Состояние растительности по спутниковым данным"),
        "Landsat 8/9 · NDVI · 30 m" to Triple("Landsat 8/9 · NDVI · 30 m", "Landsat 8/9 · NDVI · 30 m", "Landsat 8/9 · NDVI · 30 м"),
        "NDVI compares red and near-infrared reflectance to describe vegetation greenness. Higher values often indicate denser green vegetation." to Triple("NDVI, bitki örtüsünün yeşilliğini tanımlamak için kırmızı ve yakın kızılötesi yansımayı karşılaştırır. Daha yüksek değerler çoğunlukla daha yoğun yeşil bitki örtüsüne işaret eder.", "NDVI ösümlikleriň ýaşyllygyny häsiýetlendirmek üçin gyzyl we ýakyn infragyzyl şöhlelenmäni deňeşdirýär. Ýokary bahalar köplenç has gür ýaşyl ösümlik örtügini görkezýär.", "NDVI сравнивает отражение красного и ближнего инфракрасного диапазонов для оценки зелёности растительности. Более высокие значения часто указывают на более густую зелёную растительность."),
        "NDVI is not a direct desertification measurement. Season, soil, water, cloud and sensor differences affect the signal." to Triple("NDVI doğrudan çölleşme ölçümü değildir. Mevsim, toprak, su, bulut ve sensör farklılıkları sinyali etkiler.", "NDVI çölleşmäniň göni ölçegi däldir. Möwsüm, toprak, suw, bulut we datçik tapawutlary görkezijä täsir edýär.", "NDVI не является прямым измерением опустынивания. На сигнал влияют сезон, почва, вода, облачность и различия датчиков."),
        "PUBLISHED" to Triple("YAYIMLANDI", "ÇAP EDILDI", "ОПУБЛИКОВАНО"),
        "LANDSAT 8 · NDVI · 26 OCT 2026" to Triple("LANDSAT 8 · NDVI · 26 EKİM 2026", "LANDSAT 8 · NDVI · 2026-NJY ÝYL 26-NJY OKTÝABRY", "LANDSAT 8 · NDVI · 26 ОКТЯБРЯ 2026"),
        "Rivers & Water Network" to Triple("Nehirler ve Su Ağı", "Derýalar we suw ulgamy", "Реки и водная сеть"),
        "Mapped rivers, canals and streams" to Triple("Haritalanmış nehirler, kanallar ve akarsular", "Kartalaşdyrylan derýalar, kanallar we akymlar", "Нанесённые на карту реки, каналы и водотоки"),
        "OpenStreetMap contributors · ODbL" to Triple("OpenStreetMap katkıda bulunanları · ODbL", "OpenStreetMap goşant goşanlar · ODbL", "Участники OpenStreetMap · ODbL"),
        "Mapped river and canal lines provide geographic context for the Amu Darya, Murgap, Tejen and connected water networks." to Triple("Haritalanmış nehir ve kanal çizgileri Amu Derya, Murgap, Tejen ve bağlantılı su ağları için coğrafi bağlam sağlar.", "Kartalaşdyrylan derýa we kanal çyzyklary Amyderýa, Murgap, Tejen we olara birikýän suw ulgamlary barada geografik maglumat berýär.", "Нанесённые на карту линии рек и каналов дают географический контекст для Амударьи, Мургаба, Теджена и связанных водных сетей."),
        "Mapped lines are not live water-flow measurements and may be incomplete or outdated." to Triple("Haritadaki çizgiler anlık su akışı ölçümleri değildir; eksik veya güncelliğini yitirmiş olabilir.", "Kartadaky çyzyklar suwuň häzirki akymyny ölçemeýär; olar doly bolmazlygy ýa-da könelmegi mümkin.", "Линии на карте не являются измерениями текущего водного потока и могут быть неполными или устаревшими."),
        "Groundwater & Surface Water" to Triple("Yeraltı ve Yüzey Suları", "Ýerasty we ýerüsti suwlar", "Подземные и поверхностные воды"),
        "Historical surface-water patterns" to Triple("Tarihsel yüzey suyu örüntüleri", "Ýerüsti suwlaryň taryhy ýagdaýy", "Исторические закономерности поверхностных вод"),
        "JRC Global Surface Water · 1984–2024; WHYMAP" to Triple("JRC Küresel Yüzey Suyu · 1984–2024; WHYMAP", "JRC Global Surface Water · 1984–2024; WHYMAP", "JRC Global Surface Water · 1984–2024; WHYMAP"),
        "Surface-water occurrence shows where water was detected over a long historical record. Groundwater basin maps add regional hydrogeological context." to Triple("Yüzey suyu görülme sıklığı, uzun tarihsel kayıt boyunca suyun nerelerde tespit edildiğini gösterir. Yeraltı suyu havzası haritaları bölgesel hidrojeolojik bağlam sağlar.", "Ýerüsti suwunyň duş gelme ýygylygy uzak taryhy döwürde suwuň nirelerde ýüze çykarylandygyny görkezýär. Ýerasty suw basseýnleriniň kartalary sebitleýin gidrogeologik maglumat berýär.", "Частота обнаружения поверхностной воды показывает, где вода фиксировалась за длительный исторический период. Карты подземных водоносных бассейнов дают региональный гидрогеологический контекст."),
        "Historical occurrence is not today's water level. Regional groundwater maps do not measure local well depth." to Triple("Tarihsel görülme sıklığı bugünkü su seviyesini göstermez. Bölgesel yeraltı suyu haritaları yerel kuyu derinliğini ölçmez.", "Taryhy duş gelme häzirki suw derejesi däldir. Sebitleýin ýerasty suw kartalary ýerli guýynyň çuňlugyny ölçemeýär.", "Историческая частота обнаружения не отражает сегодняшний уровень воды. Региональные карты подземных вод не измеряют глубину местных колодцев."),
        "LANDSAT 8 · MNDWI · 26 OCT 2026" to Triple("LANDSAT 8 · MNDWI · 26 EKİM 2026", "LANDSAT 8 · MNDWI · 2026-NJY ÝYL 26-NJY OKTÝABRY", "LANDSAT 8 · MNDWI · 26 ОКТЯБРЯ 2026"),
        "Land Cover" to Triple("Arazi Örtüsü", "Ýer örtügi", "Земной покров"),
        "Satellite land-cover classes" to Triple("Uydu verileriyle arazi örtüsü sınıfları", "Hemra arkaly ýer örtüginiň görnüşleri", "Классы земного покрова по спутниковым данным"),
        "ESA WorldCover · 10 m · 2021" to Triple("ESA WorldCover · 10 m · 2021", "ESA WorldCover · 10 m · 2021", "ESA WorldCover · 10 м · 2021"),
        "Land-cover classes distinguish broad surface types such as trees, grassland, cropland, built-up areas, bare ground and water." to Triple("Arazi örtüsü sınıfları ağaçlık, çayır, tarım alanı, yapılaşmış alan, çıplak zemin ve su gibi temel yüzey türlerini ayırt eder.", "Ýer örtüginiň görnüşleri tokaý, otluk, ekin meýdany, gurlan ýer, açyk toprak we suw ýaly esasy ýer görnüşlerini tapawutlandyrýar.", "Классы земного покрова различают основные типы поверхности: леса, луга, сельхозугодья, застройку, голую почву и воду."),
        "This is a 2021 reference product, not a live land-cover map. Classification errors are possible." to Triple("Bu, canlı arazi örtüsü haritası değil, 2021 yılına ait referans ürünüdür. Sınıflandırma hataları olabilir.", "Bu janly ýer örtügi kartasy däl, 2021-nji ýylyň salgylanma maglumatydyr. Toparlamakda ýalňyşlyklar bolup biler.", "Это эталонный продукт за 2021 год, а не актуальная карта земного покрова. Возможны ошибки классификации."),
        "Geology & Fault Context" to Triple("Jeoloji ve Fay Bağlamı", "Geologiýa we jaýryklar barada maglumat", "Геология и разломы"),
        "Geological units and mapped faults" to Triple("Jeolojik birimler ve haritalanmış faylar", "Geologik birlikler we kartalaşdyrylan jaýryklar", "Геологические единицы и нанесённые на карту разломы"),
        "GEM Global Active Faults · Macrostrat" to Triple("GEM Küresel Aktif Faylar · Macrostrat", "GEM Global Active Faults · Macrostrat", "GEM Global Active Faults · Macrostrat"),
        "Geological layers provide regional context about mapped rock units and known fault traces." to Triple("Jeolojik katmanlar, haritalanmış kaya birimleri ve bilinen fay izleri hakkında bölgesel bağlam sağlar.", "Geologik gatlaklar kartalaşdyrylan dag jynslary we belli bolan jaýryk yzlary barada sebitleýin maglumat berýär.", "Геологические слои дают региональный контекст о нанесённых на карту горных породах и известных следах разломов."),
        "The fault layer is not a complete geological map and cannot forecast earthquakes. Map scales vary by location." to Triple("Fay katmanı eksiksiz bir jeoloji haritası değildir ve deprem tahmini yapamaz. Harita ölçekleri konuma göre değişir.", "Jaýryk gatlagy doly geologik karta däldir we ýer titremesini öňünden aýdyp bilmeýär. Karta ölçegleri ýere görä üýtgeýär.", "Слой разломов не является полной геологической картой и не позволяет прогнозировать землетрясения. Масштаб карт зависит от местоположения."),
        "3D Elevation" to Triple("3B Yükseklik", "3D beýiklik", "3D-рельеф"),
        "A sampled three-dimensional terrain model" to Triple("Örneklenmiş üç boyutlu arazi modeli", "Nusgalar esasynda döredilen üç ölçegli ýer modeli", "Выборочная трёхмерная модель местности"),
        "Copernicus DEM GLO-30; GLO-90 fallback" to Triple("Copernicus DEM GLO-30; GLO-90 yedek kaynak", "Copernicus DEM GLO-30; GLO-90 ätiýaçlyk", "Copernicus DEM GLO-30; резервный GLO-90"),
        "A digital elevation model can reveal regional relief and the contrast between the Karakum lowlands and mountain regions." to Triple("Sayısal yükseklik modeli, bölgesel yer şekillerini ve Karakum alçak alanları ile dağlık bölgeler arasındaki farkı ortaya koyabilir.", "Sanly beýiklik modeli sebitleýin relýefi we Garagum peslikleri bilen daglyk ýerleriň arasyndaky tapawudy görkezýär.", "Цифровая модель высот показывает региональный рельеф и контраст между низменностями Каракумов и горными районами."),
        "The national mesh is simplified. Copernicus DEM is a surface model, not a bare-earth engineering survey." to Triple("Ülke ölçeğindeki ağ sadeleştirilmiştir. Copernicus DEM, çıplak zemin mühendislik ölçümü değil, yüzey modelidir.", "Milli gözenek ýönekeýleşdirilendir. Copernicus DEM arassa ýeriň inženerçilik ölçegi däl-de, üstki ýüzüň modelidir.", "Национальная сетка упрощена. Copernicus DEM — это модель поверхности, а не инженерная съёмка голой земли."),
        "Caspian Coast" to Triple("Hazar Kıyısı", "Hazar deňziniň kenary", "Побережье Каспия"),
        "Historical coastal-water patterns" to Triple("Tarihsel kıyı suyu örüntüleri", "Kenarýaka suwlarynyň taryhy ýagdaýy", "Исторические закономерности прибрежных вод"),
        "Long-term surface-water records can help explore where the Caspian shoreline and coastal wetlands have changed." to Triple("Uzun dönemli yüzey suyu kayıtları, Hazar kıyı çizgisinin ve kıyı sulak alanlarının nerelerde değiştiğini incelemeye yardımcı olabilir.", "Ýerüsti suwlaryň uzak möhletli ýazgylary Hazar deňziniň kenar çyzygynyň we kenarýaka batgalyk ýerleriň nirede üýtgändigini öwrenmäge kömek edip biler.", "Долгосрочные записи о поверхностных водах помогают изучать изменения береговой линии Каспия и прибрежных водно-болотных угодий."),
        "This is not a survey-grade, dated shoreline-retreat measurement. Tides, seasonality and water-level changes matter." to Triple("Bu, ölçme hassasiyetinde ve belirli bir tarihe ait kıyı gerilemesi ölçümü değildir. Gelgit, mevsimsellik ve su seviyesi değişimleri önemlidir.", "Bu ölçeg derejesindäki, senesi anyk kenar çekiliş ölçegi däldir. Suwuň joşmagy, möwsümleýin ýagdaý we suw derejesiniň üýtgemegi möhümdir.", "Это не геодезическое измерение отступления берега с точной датой. Важны приливы, сезонность и изменения уровня воды."),
        "Climate & Precipitation" to Triple("İklim ve Yağış", "Howa we ygallar", "Климат и осадки"),
        "Regional climate patterns" to Triple("Bölgesel iklim örüntüleri", "Sebitleýin howa ýagdaýy", "Региональные климатические закономерности"),
        "NASA GPM IMERG · ERA5-Land" to Triple("NASA GPM IMERG · ERA5-Land", "NASA GPM IMERG · ERA5-Land", "NASA GPM IMERG · ERA5-Land"),
        "Satellite precipitation estimates and reanalysis provide a regional view of rainfall and climate variability." to Triple("Uydu yağış tahminleri ve yeniden analiz verileri, yağış ve iklim değişkenliğinin bölgesel görünümünü sağlar.", "Hemra arkaly ygalyň çaklamalary we gaýtadan seljeriş maglumatlary ygalyň hem-de howanyň üýtgeýşiniň sebitleýin görnüşini berýär.", "Спутниковые оценки осадков и реанализ дают региональное представление об осадках и изменчивости климата."),
        "Reanalysis and satellite estimates are not the same as direct weather-station measurements." to Triple("Yeniden analiz ve uydu tahminleri, meteoroloji istasyonlarının doğrudan ölçümleriyle aynı değildir.", "Gaýtadan seljeriş we hemra çaklamalary howa stansiýalarynyň göni ölçegleri bilen deň däldir.", "Реанализ и спутниковые оценки не равны прямым измерениям метеостанций."),
        "Geographic Change" to Triple("Coğrafi Değişim", "Geografik üýtgeşmeler", "Географические изменения"),
        "Compare satellite observations over time" to Triple("Uydu gözlemlerini zaman içinde karşılaştırın", "Hemra gözegçiliklerini wagt boýunça deňeşdiriň", "Сравнение спутниковых наблюдений во времени"),
        "Landsat 8/9 · NDVI, NDMI, MNDWI and LST" to Triple("Landsat 8/9 · NDVI, NDMI, MNDWI ve LST", "Landsat 8/9 · NDVI, NDMI, MNDWI we LST", "Landsat 8/9 · NDVI, NDMI, MNDWI и LST"),
        "Before-and-after products can reveal spectral differences across dates when images are co-registered and comparable." to Triple("Öncesi-sonrası ürünleri, görüntüler aynı koordinat sistemine getirilip karşılaştırılabilir olduğunda tarihler arasındaki spektral farkları ortaya koyabilir.", "Öňki we soňky önümler şekiller bir koordinat ulgamyna getirilip deňeşdirilende seneleriň arasyndaky spektral tapawutlary görkezip biler.", "Продукты сравнения до и после выявляют спектральные различия между датами, если снимки совмещены и сопоставимы."),
        "A visual difference alone does not prove environmental change or its cause. Cloud and valid-pixel coverage matter." to Triple("Yalnızca görsel bir fark, çevresel değişimi veya nedenini kanıtlamaz. Bulutluluk ve geçerli piksel kapsamı önemlidir.", "Diňe şekildäki tapawut daşky gurşawyň üýtgändigini ýa-da onuň sebäbini subut etmeýär. Bulutlylyk we dogry piksel örtügi möhümdir.", "Одно лишь визуальное различие не доказывает экологическое изменение или его причину. Важны облачность и охват достоверных пикселей."),
        "LANDSAT DATE-PAIR · NDVI COMPARISON" to Triple("LANDSAT TARİH ÇİFTİ · NDVI KARŞILAŞTIRMASI", "LANDSAT SENE JÜBÜTI · NDVI DEŇEŞDIRMESI", "ПАРА ДАТ LANDSAT · СРАВНЕНИЕ NDVI"),
        "Land Surface Temperature" to Triple("Yüzey Sıcaklığı", "Ýer üstü temperaturasy", "Температура поверхности"),
        "Daytime thermal patterns" to Triple("Gündüz termal örüntüleri", "Gündizki ýylylyk ýagdaýy", "Дневные тепловые закономерности"),
        "Landsat ST_B10 · 30 m" to Triple("Landsat ST_B10 · 30 m", "Landsat ST_B10 · 30 m", "Landsat ST_B10 · 30 м"),
        "Thermal imagery estimates the temperature of the land surface and can show spatial patterns across a scene." to Triple("Termal görüntüler, kara yüzeyinin sıcaklığını tahmin eder ve bir sahnedeki mekânsal örüntüleri gösterebilir.", "Ýylylyk şekilleri ýer üstüniň temperaturasyny çaklaýar we sahnanyň dürli ýerlerindäki tapawutlary görkezip biler.", "Тепловые снимки оценивают температуру земной поверхности и показывают её пространственное распределение на снимке."),
        "Land-surface temperature is not air temperature and is not the temperature of the Darvaza fire." to Triple("Yüzey sıcaklığı hava sıcaklığı değildir ve Darvaza yangınının sıcaklığını göstermez.", "Ýer üstüniň temperaturasy howanyň temperaturasy däldir we Derweze otunyň temperaturasyny görkezmeýär.", "Температура поверхности — это не температура воздуха и не температура огня в Дарвазе."),
        "LANDSAT 8 · SURFACE TEMPERATURE" to Triple("LANDSAT 8 · YÜZEY SICAKLIĞI", "LANDSAT 8 · ÝER ÜSTÜNIŇ TEMPERATURASY", "LANDSAT 8 · ТЕМПЕРАТУРА ПОВЕРХНОСТИ"),
        "Darvaza Crater Observatory" to Triple("Darvaza Krater Gözlemevi", "Derweze krater obserwatoriýasy", "Обсерватория кратера Дарваза"),
        "Satellite evidence around the gas crater" to Triple("Gaz krateri çevresindeki uydu kanıtları", "Gaz krateriniň töweregindäki hemra subutnamalary", "Спутниковые данные вокруг газового кратера"),
        "Landsat · Sentinel-1 · Sentinel-2 · VIIRS / MODIS" to Triple("Landsat · Sentinel-1 · Sentinel-2 · VIIRS / MODIS", "Landsat · Sentinel-1 · Sentinel-2 · VIIRS / MODIS", "Landsat · Sentinel-1 · Sentinel-2 · VIIRS / MODIS"),
        "The project combines satellite observations, published raster products and a scientific field guide focused on the Darvaza gas crater." to Triple("Proje; Darvaza gaz kraterine odaklanan uydu gözlemlerini, yayımlanmış raster ürünlerini ve bilimsel saha rehberini bir araya getirir.", "Taslama Derweze gaz kraterine gönükdirilen hemra gözegçiliklerini, çap edilen raster önümlerini we ylmy meýdan gollanmasyny birleşdirýär.", "Проект объединяет спутниковые наблюдения, опубликованные растровые продукты и научный справочник о газовом кратере Дарваза."),
        "Hotspot detections are not direct crater-temperature measurements. Candidate segmentation is not a validated crater boundary." to Triple("Sıcak nokta tespitleri krater sıcaklığının doğrudan ölçümü değildir. Aday segmentasyonu doğrulanmış krater sınırı değildir.", "Gyzgyn nokatlaryň ýüze çykarylmagy krateriň temperaturasynyň göni ölçegi däldir. Deslapky segmentasiýa tassyklanan krater araçägi däldir.", "Обнаружение тепловых аномалий не является прямым измерением температуры кратера. Предварительная сегментация не является подтверждённой границей кратера."),
        "PROJECT CORE" to Triple("PROJENİN TEMELİ", "TASLAMANYŇ ESASY", "ОСНОВА ПРОЕКТА"),
        "SENTINEL-2 · CANDIDATE PREVIEW · NOT A VALIDATED BOUNDARY" to Triple("SENTINEL-2 · ADAY ÖNİZLEMESİ · DOĞRULANMIŞ SINIR DEĞİL", "SENTINEL-2 · DESLAPKY ŞEKIL · TASSYKLANYLAN ARAÇÄK DÄL", "SENTINEL-2 · ПРЕДВАРИТЕЛЬНЫЙ СНИМОК · ГРАНИЦА НЕ ПОДТВЕРЖДЕНА")
,
        "PROJECT CORE" to Triple("PROJENİN TEMELİ", "TASLAMANYŇ ESASY", "ОСНОВА ПРОЕКТА"),
        "01 · WHAT IS IT?" to Triple("01 · NEDİR?", "01 · BU NÄME?", "01 · ЧТО ЭТО?"),
        "02 · HOW DID IT FORM?" to Triple("02 · NASIL OLUŞTU?", "02 · OL NÄDIP DÖREDI?", "02 · КАК ОН ОБРАЗОВАЛСЯ?"),
        "03 · WHEN DID IT FORM?" to Triple("03 · NE ZAMAN OLUŞTU?", "03 · HAÇAN DÖREDI?", "03 · КОГДА ОН ОБРАЗОВАЛСЯ?"),
        "04 · WHEN DID THE FIRE START?" to Triple("04 · YANGIN NE ZAMAN BAŞLADI?", "04 · OT HAÇAN BAŞLADY?", "04 · КОГДА НАЧАЛСЯ ПОЖАР?"),
        "05 · WHAT HAVE SATELLITES FOUND?" to Triple("05 · UYDULAR NE BULDU?", "05 · HEMRALAR NÄME TAPDY?", "05 · ЧТО ОБНАРУЖИЛИ СПУТНИКИ?"),
        "06 · METHANE ESTIMATE" to Triple("06 · METAN TAHMİNİ", "06 · METANYŇ ÇAKLAMASY", "06 · ОЦЕНКА МЕТАНА"),
        "07 · WHAT REMAINS UNKNOWN?" to Triple("07 · NELER BİLİNMİYOR?", "07 · NÄMELER NÄBELLIGINE GALÝAR?", "07 · ЧТО ОСТАЁТСЯ НЕИЗВЕСТНЫМ?"),
        "SCIENTIFIC LIMIT" to Triple("BİLİMSEL SINIRLAMA", "YLMY ÇÄKLENDIRME", "НАУЧНЫЕ ОГРАНИЧЕНИЯ"),
        "OPEN 2026 SATELLITE STUDY  ↗" to Triple("2026 UYDU ARAŞTIRMASINI AÇ  ↗", "2026-NJY ÝYLDAKY HEMRA BARLAGYNY AÇ  ↗", "ОТКРЫТЬ СПУТНИКОВОЕ ИССЛЕДОВАНИЕ 2026 Г.  ↗"),
        "THE PROJECT" to Triple("PROJE", "TASLAMA", "ПРОЕКТ"),
        "An environmental observatory focused on the Darvaza gas crater and a geographic explorer for Turkmenistan." to Triple("Darvaza gaz kraterine odaklanan çevresel gözlemevi ve Türkmenistan için coğrafi keşif aracı.", "Derweze gaz kraterine gönükdirilen daşky gurşaw gözegçiligi we Türkmenistan üçin geografik gözleg guraly.", "Экологическая обсерватория, посвящённая газовому кратеру Дарваза, и географический атлас Туркменистана."),
        "PROJECT PRINCIPLE" to Triple("PROJE İLKESİ", "TASLAMANYŇ ESASY DÜZGÜNI", "ПРИНЦИП ПРОЕКТА"),
        "Discovery is not analysis. Satellite catalogue records identify available scenes; processing, quality control, uncertainty estimation and independent validation are needed before publishing environmental measurements." to Triple("Keşif, analiz demek değildir. Uydu kataloğu kayıtları mevcut görüntüleri belirler; çevresel ölçümleri yayımlamadan önce işleme, kalite kontrolü, belirsizlik tahmini ve bağımsız doğrulama gerekir.", "Gözleg seljeriş däldir. Hemra katalog ýazgylary elýeterli şekilleri görkezýär; daşky gurşaw ölçeglerini çap etmezden öň işlemek, hil gözegçiligi, näbelliligi bahalandyrmak we garaşsyz tassyklamak zerurdyr.", "Обнаружение данных — ещё не анализ. Записи спутникового каталога указывают доступные снимки; перед публикацией экологических измерений необходимы обработка, контроль качества, оценка неопределённости и независимая проверка."),
        "DATA CATALOGUE" to Triple("VERİ KATALOĞU", "MAGLUMAT KATALOGY", "КАТАЛОГ ДАННЫХ"),
        "The app reads the published manifest from Hugging Face with a GitHub raw fallback and caches the last successful response on the device." to Triple("Uygulama, yayımlanmış manifest dosyasını Hugging Face üzerinden okur; gerekirse GitHub raw kaynağına geçer ve son başarılı yanıtı cihazda saklar.", "Program çap edilen manifest faýlyny Hugging Face arkaly okaýar, zerur bolsa GitHub raw çeşmesine geçýär we iň soňky üstünlikli jogaby enjamda saklaýar.", "Приложение загружает опубликованный манифест с Hugging Face, при необходимости использует резервный источник GitHub raw и сохраняет последний успешный ответ на устройстве."),
        "OFFLINE BEHAVIOUR" to Triple("ÇEVRİMDIŞI ÇALIŞMA", "INTERNETSIZ IŞLEÝŞI", "РАБОТА БЕЗ ИНТЕРНЕТА"),
        "The last successfully downloaded catalogue remains available offline. Live maps and large raster datasets still require a network connection." to Triple("Başarıyla indirilen son katalog çevrimdışıyken kullanılabilir. Canlı haritalar ve büyük raster veri kümeleri için yine de internet bağlantısı gerekir.", "Iň soňky üstünlikli ýükläp alnan katalog internetsiz hem elýeterlidir. Janly kartalar we uly raster maglumat toplumlary üçin internet birikmesi gerek.", "Последний успешно загруженный каталог доступен без интернета. Для актуальных карт и больших растровых наборов данных по-прежнему требуется подключение к сети."),
        "SOURCE CODE" to Triple("KAYNAK KODU", "ÇEŞME KODY", "ИСХОДНЫЙ КОД"),
        "OPEN SOURCE REPOSITORY ↗" to Triple("KAYNAK KOD DEPOSUNU AÇ ↗", "ÇEŞME KODUNYŇ DEPOSYNY AÇ ↗", "ОТКРЫТЬ РЕПОЗИТОРИЙ ИСХОДНОГО КОДА ↗"),
        "OPEN FULL INTERACTIVE EXPLORER" to Triple("TAM ETKİLEŞİMLİ KEŞİF ARACINI AÇ", "DOLY INTERAKTIW GÖZLEGI AÇ", "ОТКРЫТЬ ПОЛНЫЙ ИНТЕРАКТИВНЫЙ АТЛАС"),
        "Darvaza Gas Crater" to Triple("Darvaza Gaz Krateri", "Derweze gaz krateri", "Газовый кратер Дарваза"),
        "Sentinel-2 candidate preview" to Triple("Sentinel-2 aday önizlemesi", "Sentinel-2 deslapky şekili", "Предварительный снимок Sentinel-2"),
        "COLOUR READING GUIDE · COMMON CONVENTION" to Triple("RENK OKUMA KILAVUZU · YAYGIN KULLANIM", "REŇKLERI OKAMAK BOÝUNÇA GOLLANMA · KÖP ULANYLÝAN DÜZGÜN", "РУКОВОДСТВО ПО ЦВЕТАМ · ОБЩЕПРИНЯТАЯ СХЕМА"),
        "Illustrative interpretation only. The published raster's own colour bar, units and processing notes take priority; palettes may differ." to Triple("Bu yalnızca örnek bir yorumdur. Yayımlanan rasterın kendi renk skalası, birimleri ve işleme notları önceliklidir; renk paletleri farklı olabilir.", "Bu diňe düşündiriş üçin mysaldyr. Çap edilen rasteriň öz reňk şkalasy, ölçeg birlikleri we işleniş bellikleri esasy bolup durýar; reňkler tapawutlanyp biler.", "Это только пример интерпретации. Приоритет имеют собственная цветовая шкала, единицы измерения и примечания к обработке опубликованного растра; палитры могут различаться."),
        "MAP DATA & LIMITS" to Triple("HARİTA VERİSİ VE SINIRLAMALAR", "KARTA MAGLUMATLARY WE ÇÄKLENDIRMELER", "ДАННЫЕ КАРТЫ И ОГРАНИЧЕНИЯ")
,
        "TURKMENISTAN" to Triple("TÜRKMENİSTAN", "TÜRKMENISTAN", "ТУРКМЕНИСТАН"),
        "Turkmenistan" to Triple("Türkmenistan", "Türkmenistan", "Туркменистан"),
        "© OpenStreetMap contributors" to Triple("© OpenStreetMap katkıda bulunanları", "© OpenStreetMap goşant goşanlar", "© участники OpenStreetMap"),
        "Discovery is not analysis. Satellite catalogue records identify available scenes; processing, quality control, uncertainty estimation and independent validation are needed before publishing environmental measurements." to Triple("Discovery is not analysis. Uydu kataloğu kayıtları mevcut görüntüleri belirler; çevresel ölçümleri yayımlamadan önce işleme, kalite kontrolü, belirsizlik tahmini ve bağımsız doğrulama gerekir.", "Discovery is not analysis. Hemra katalog ýazgylary elýeterli şekilleri görkezýär; daşky gurşaw ölçeglerini çap etmezden öň işlemek, hil gözegçiligi, näbelliligi bahalandyrmak we garaşsyz tassyklamak zerurdyr.", "Discovery is not analysis. Записи спутникового каталога указывают доступные снимки; перед публикацией экологических измерений необходимы обработка, контроль качества, оценка неопределённости и независимая проверка.")
,
        "JRC Global Surface Water · 1984–2024" to Triple("JRC Küresel Yüzey Suyu · 1984–2024", "JRC Global Surface Water · 1984–2024", "JRC Global Surface Water · 1984–2024"),
        "LANDSAT 8 · NDVI · 26 OCT 2026" to Triple("LANDSAT 8 · NDVI · 26 EKİM 2026", "LANDSAT 8 · NDVI · 2026-njy ýylyň 26-njy oktýabry", "LANDSAT 8 · NDVI · 26 ОКТЯБРЯ 2026"),
        "LANDSAT 8 · MNDWI · 26 OCT 2026" to Triple("LANDSAT 8 · MNDWI · 26 EKİM 2026", "LANDSAT 8 · MNDWI · 2026-njy ýylyň 26-njy oktýabry", "LANDSAT 8 · MNDWI · 26 ОКТЯБРЯ 2026"),
        "Not synced" to Triple("Eşitlenmedi", "Sinhronlaşmady", "Не синхронизировано")
,
        "LIVE" to Triple("CANLI", "JANLY", "В СЕТИ")
,
        "Could not reach the published catalogue. The last saved snapshot is kept on this device." to Triple("Yayımlanan kataloğa ulaşılamadı. Son kaydedilen anlık görüntü bu cihazda tutuluyor.", "Çap edilen kataloga birikdirip bolmady. Iň soňky saklanan maglumat enjamda galdy.", "Не удалось подключиться к опубликованному каталогу. Последняя сохранённая версия остаётся на устройстве."),
        "Connect to the internet to load the published catalogue." to Triple("Yayımlanan kataloğu yüklemek için internete bağlanın.", "Çap edilen katalogy ýüklemek üçin internete birigiň.", "Подключитесь к интернету, чтобы загрузить опубликованный каталог."),
        "The published file did not contain an observation catalogue." to Triple("Yayımlanan dosyada gözlem kataloğu bulunamadı.", "Çap edilen faýlda gözegçilik katalogy ýok.", "В опубликованном файле отсутствует каталог наблюдений."),
        "Published project manifest loaded successfully." to Triple("Yayımlanmış proje manifesti başarıyla yüklendi.", "Çap edilen taslama manifesti üstünlikli ýüklenildi.", "Манифест проекта успешно загружен."),
        "The downloaded catalogue could not be parsed. The previous cached snapshot is preserved." to Triple("İndirilen katalog çözümlenemedi. Önceki önbellek kaydı korundu.", "Ýüklenen katalogy okap bolmady. Öňki keşlenen maglumat saklandy.", "Не удалось обработать загруженный каталог. Предыдущая сохранённая версия сохранена."),
        "Unknown source" to Triple("Bilinmeyen kaynak", "Näbelli çeşme", "Неизвестный источник"),
        "Unknown" to Triple("Bilinmiyor", "Näbelli", "Неизвестно"),
        "PROJECT CORE" to Triple("PROJENİN TEMELİ", "TASLAMANYŇ ESASY", "ОСНОВА ПРОЕКТА"),
        "Geography topics" to Triple("Coğrafya konuları", "Geografik temalar", "Географические темы"),
        "Field map" to Triple("Saha haritası", "Meýdan kartasy", "Карта района"),
        "DATA FEED" to Triple("VERİ AKIŞI", "MAGLUMAT AKYMY", "ПОТОК ДАННЫХ"),
        "12 GEOGRAPHY MODULES" to Triple("12 COĞRAFYA MODÜLÜ", "12 GEOGRAFIK MODUL", "12 ГЕОГРАФИЧЕСКИХ МОДУЛЕЙ"),
        "THE DARVAZA GAS CRATER" to Triple("DARVAZA GAZ KRATERİ", "DERWEZE GAZ KRATERI", "ГАЗОВЫЙ КРАТЕР ДАРВАЗА")
,
        "40.2524° N · 58.4393° E" to Triple("40.2524° K · 58.4393° D", "40.2524° D · 58.4393° G", "40.2524° с. ш. · 58.4393° в. д.")
        ,
        "Landsat 8/9 · NDVI · 30 m" to Triple("Landsat 8/9 · NDVI · 30 m çözünürlüklü uydu verisi", "Landsat 8/9 · NDVI · 30 m ölçegli hemra maglumatlary", "Landsat 8/9 · спутниковые данные NDVI с разрешением 30 м"),
        "JRC Global Surface Water · 1984–2024; WHYMAP" to Triple("JRC Küresel Yüzey Suyu · 1984–2024; WHYMAP yeraltı suyu haritaları", "JRC Global Surface Water · 1984–2024; WHYMAP ýerasty suw kartalary", "JRC Global Surface Water · 1984–2024; карты подземных вод WHYMAP"),
        "ESA WorldCover · 10 m · 2021" to Triple("ESA WorldCover · 10 m · 2021 arazi örtüsü veri seti", "ESA WorldCover · 10 m · 2021 ýer örtügi maglumat toplumy", "ESA WorldCover · набор данных о земном покрове за 2021 год, 10 м"),
        "GEM Global Active Faults · Macrostrat" to Triple("GEM Küresel Aktif Faylar · Macrostrat jeoloji veri tabanı", "GEM Global Active Faults · Macrostrat geologiýa maglumatlar binýady", "GEM Global Active Faults · геологическая база Macrostrat"),
        "JRC Global Surface Water · 1984–2024" to Triple("JRC Küresel Yüzey Suyu · 1984–2024 tarihsel veri seti", "JRC Global Surface Water · 1984–2024 taryhy maglumat toplumy", "JRC Global Surface Water · исторический набор данных за 1984–2024 годы"),
        "NASA GPM IMERG · ERA5-Land" to Triple("NASA GPM IMERG · ERA5-Land yağış ve iklim veri setleri", "NASA GPM IMERG · ERA5-Land ygallar we klimat maglumatlary", "NASA GPM IMERG · ERA5-Land — наборы данных об осадках и климате"),
        "Landsat ST_B10 · 30 m" to Triple("Landsat ST_B10 · 30 m termal uydu bandı", "Landsat ST_B10 · 30 m ýylylyk hemra zolagy", "Landsat ST_B10 · тепловой спутниковый канал, 30 м"),
        "Landsat · Sentinel-1 · Sentinel-2 · VIIRS / MODIS" to Triple("Landsat · Sentinel-1 · Sentinel-2 · VIIRS / MODIS uydu gözlem sistemleri", "Landsat · Sentinel-1 · Sentinel-2 · VIIRS / MODIS hemra gözegçilik ulgamlary", "Landsat · Sentinel-1 · Sentinel-2 · VIIRS / MODIS — спутниковые системы наблюдения"),
        "OFFLINE · SAVED SNAPSHOT" to Triple("ÇEVRİMDIŞI · KAYITLI ÖZET", "OFFLINE · ÝAZGYDAKY MAGLUMAT", "ОФЛАЙН · СОХРАНЁННЫЙ СНИМОК"),
        "The live catalogue could not be reached. Showing the last saved snapshot; live connectivity is not confirmed." to Triple("Canlı kataloğa ulaşılamadı. Son kaydedilen özet gösteriliyor; canlı bağlantı doğrulanmadı.", "Janly kataloga birikdirip bolmady. Iň soňky saklanan ýazgy görkezilýär; janly birikme tassyklanmady.", "Не удалось связаться с актуальным каталогом. Показан последний сохранённый снимок; наличие соединения с источником не подтверждено."),
        "The published catalogue could not be reached and no saved observations are available." to Triple("Yayımlanmış kataloğa ulaşılamadı ve kayıtlı gözlem bulunmuyor.", "Çap edilen kataloga birikdirip bolmady we saklanan gözegçilik maglumatlary ýok.", "Не удалось связаться с опубликованным каталогом, сохранённых наблюдений нет."),

        "Provider not specified" to Triple("Sağlayıcı belirtilmemiş", "Üpjün ediji görkezilmedi", "Поставщик не указан"),
        "status not reported" to Triple("durum bildirilmedi", "ýagdaý habar berilmedi", "статус не сообщён"),
        "Last acquisition" to Triple("Son alım", "Soňky alnan senesi", "Последнее получение"),
        "Access" to Triple("Erişim", "Elýeterlilik", "Доступ"),
        "scenes" to Triple("sahne", "sahna", "сцен"),
        "healthy" to Triple("sağlıklı", "sagdyn", "исправен"),
        "partial" to Triple("kısmi", "bölekleýin", "частично"),
        "degraded" to Triple("bozulmuş", "ýaramazlaşan", "работает с ограничениями"),
        "unavailable" to Triple("kullanılamıyor", "elýeterli däl", "недоступен"),
        "unknown" to Triple("bilinmiyor", "näbelli", "неизвестно"),
        "RECENT OBSERVATIONS" to Triple("SON GÖZLEMLER", "SOŇKY GÖZEGÇILIKLER", "ПОСЛЕДНИЕ НАБЛЮДЕНИЯ"),
        "Latest dated entries from the published catalogue. Discovery-only records are not processed measurements." to Triple("Yayımlanmış katalogdaki en son tarihli kayıtlar. Yalnızca keşif amaçlı kayıtlar işlenmiş ölçüm değildir.", "Çap edilen katalogdaky iň soňky seneli ýazgylar. Diňe ýüze çykaryş ýazgylary işlenen ölçeg däldir.", "Последние датированные записи опубликованного каталога. Записи только об обнаружении не являются обработанными измерениями."),
        "DISCOVERY ONLY" to Triple("YALNIZCA KATALOG KAYDI", "DIŇE KATALOG ÝAZGYSY", "ТОЛЬКО ЗАПИСЬ В КАТАЛОГЕ"),
        "RASTER ASSET AVAILABLE" to Triple("RASTER VARLIĞI MEVCUT", "RASTER FAÝLY BAR", "ДОСТУПЕН РАСТРОВЫЙ ФАЙЛ"),
        "CATALOGUE RECORD" to Triple("KATALOG KAYDI", "KATALOG ÝAZGYSY", "ЗАПИСЬ В КАТАЛОГЕ"),
        "RESOLUTION" to Triple("ÇÖZÜNÜRLÜK", "ÇÖZÜRLIGI", "РАЗРЕШЕНИЕ"),
        "ASSETS" to Triple("VARLIKLAR", "FAÝLLAR", "ФАЙЛЫ"),
        "LOADING PUBLISHED IMAGE" to Triple("YAYIMLANMIŞ GÖRSEL YÜKLENİYOR", "ÇAP EDILEN ŞEKIL ÝÜKLENÝÄR", "ЗАГРУЗКА ОПУБЛИКОВАННОГО ИЗОБРАЖЕНИЯ"),
        "PREVIEW UNAVAILABLE" to Triple("ÖNİZLEME KULLANILAMIYOR", "DESLAPKY ŞEKIL ELÝETERLI DÄL", "ПРЕДПРОСМОТР НЕДОСТУПЕН"),
        "Choose a native map layer. The crater marker shows the project location; it is not a surveyed boundary or a live measurement." to Triple("Yerel bir harita katmanı seçin. Krater işaretçisi proje konumunu gösterir; ölçülmüş bir sınır veya canlı ölçüm değildir.", "Yerel harita katmanlarından birini seçin. Krater işaretçisi taslama ýerini görkezýär; ol ölçenen serhet ýa-da janly ölçeg däldir.", "Выберите нативный картографический слой. Маркер кратера показывает местоположение проекта; это не обследованная граница и не текущее измерение."),
        "BASE" to Triple("TEMEL", "ESASY", "ОСНОВА"),
        "HILLSHADE" to Triple("GÖLGELENDİRME", "RELÝEF KÖLEGESI", "ОТМЫВКА РЕЛЬЕФА"),
        "SURFACE WATER" to Triple("YÜZEY SUYU", "ÝERÜSTI SUW", "ПОВЕРХНОСТНЫЕ ВОДЫ"),
        "GEOLOGY" to Triple("JEOLOJİ", "GEOLOGIÝA", "ГЕОЛОГИЯ"),
        "OpenStreetMap base map · © OpenStreetMap contributors" to Triple("OpenStreetMap temel haritası · © OpenStreetMap katkıda bulunanları", "OpenStreetMap esasy kartasy · © OpenStreetMap goşant goşanlary", "Базовая карта OpenStreetMap · © участники OpenStreetMap"),
        "JRC Global Surface Water v1.5 · historical occurrence, 1984–2024" to Triple("JRC Global Surface Water v1.5 · 1984–2024 tarihsel görülme sıklığı", "JRC Global Surface Water v1.5 · 1984–2024 taryhy suw duş geliş ýygylygy", "JRC Global Surface Water v1.5 · историческая частота присутствия, 1984–2024"),
        "Macrostrat compiled geology · source-map scales vary" to Triple("Macrostrat derlenmiş jeoloji · kaynak harita ölçekleri değişir", "Macrostrat birleşdirilen geologiýasy · çeşme kartalarynyň masştaby üýtgeýär", "Сводная геология Macrostrat · масштабы исходных карт различаются"),
        "Esri World Hillshade · terrain relief context" to Triple("Esri World Hillshade · arazi rölyefi bağlamı", "Esri World Hillshade · relýef barada maglumat", "Esri World Hillshade · контекст рельефа"),
        "© Esri" to Triple("© Esri", "© Esri", "© Esri"),
        "© European Commission JRC / Google" to Triple("© Avrupa Komisyonu JRC / Google", "© Ýewropa Komissiýasynyň JRC / Google", "© Объединённый исследовательский центр Европейской комиссии / Google"),
        "Macrostrat · CC BY 4.0" to Triple("Macrostrat · CC BY 4.0", "Macrostrat · CC BY 4.0", "Macrostrat · CC BY 4.0"),
        "The map offers an OpenStreetMap base plus Esri World Hillshade, JRC historical surface-water occurrence (1984–2024), and Macrostrat compiled geology tiles. Internet access is required; source scale and coverage vary. The marker identifies the project location only; it is not a surveyed crater boundary or a live environmental measurement." to Triple("Harita; OpenStreetMap temel haritasına ek olarak Esri World Hillshade, JRC tarihsel yüzey suyu görülme sıklığı (1984–2024) ve Macrostrat derlenmiş jeoloji karolarını sunar. Karoları yüklemek için internet gerekir; kaynak ölçeği ve kapsama değişir. İşaretçi yalnızca proje konumunu gösterir; ölçülmüş krater sınırı veya canlı çevresel ölçüm değildir.", "Karta OpenStreetMap esasy kartasyny, Esri World Hillshade, JRC-niň 1984–2024-nji ýyllardaky taryhy ýerüsti suw ýygylygyny we Macrostrat birleşdirilen geologiýa karolaryny hödürleýär. Karolary ýüklemek üçin internet gerek; çeşmeleriň masştaby we gurşawy tapawutlanýar. Bellik diňe taslama ýerini görkezýär; ol ölçenen krater serhedi ýa-da janly ekologik ölçeg däldir.", "Карта включает базовую карту OpenStreetMap, а также тайлы Esri World Hillshade, исторической частоты присутствия поверхностных вод JRC (1984–2024) и сводной геологии Macrostrat. Для загрузки тайлов нужен интернет; масштаб и охват источников различаются. Маркер обозначает только местоположение проекта, а не обследованную границу кратера или текущее экологическое измерение."),
)
internal fun tx(language:String,text:String):String {
    val translated=translations[text] ?: return text
    return when(language) { "TR" -> translated.first; "TM" -> translated.second; "RU" -> translated.third; else -> text }
}


internal fun localizeSourceDetail(language:String, detail:String):String {
    var value = detail
    value = value.replace("Provider not specified", tx(language,"Provider not specified"))
    value = value.replace("status not reported", tx(language,"status not reported"))
    value = value.replace(" · Last acquisition: ", " · " + tx(language,"Last acquisition") + ": ")
    value = value.replace(" · Access: ", " · " + tx(language,"Access") + ": ")
    value = value.replace(" scenes", " " + tx(language,"scenes"))
    value = value.replace("healthy", tx(language,"healthy"))
    value = value.replace("partial", tx(language,"partial"))
    value = value.replace("degraded", tx(language,"degraded"))
    value = value.replace("unavailable", tx(language,"unavailable"))
    value = value.replace("unknown", tx(language,"unknown"))
    return value
}

internal fun hasFreshPublishedCatalogue(data: WatchData): Boolean =
    data.observations > 0 && !data.isStale && !data.isSample

internal fun isLiveCatalogueConnected(data: WatchData): Boolean =
    hasFreshPublishedCatalogue(data) && !data.isOffline

internal fun markOfflineSnapshot(data: WatchData): WatchData = data.copy(
    isOffline = true,
    note = if (data.observations > 0) "The live catalogue could not be reached. Showing the last saved snapshot; live connectivity is not confirmed."
        else "The published catalogue could not be reached and no saved observations are available."
)

internal data class WatchData(
    val observations: Int = 0, val processed: Int = 0, val assets: Int = 0,
    val sources: Int = 0, val generatedAt: String = "Not synced",
    val sourceNames: List<String> = emptyList(), val sourceDetails: List<String> = emptyList(),
    val note: String = "Connect to the internet to load the published catalogue.",
    val isStale: Boolean = true, val isSample: Boolean = false, val isOffline: Boolean = false,
    val recentObservations: List<ObservationSummary> = emptyList()
)

internal data class ObservationSummary(
    val id: String,
    val sourceName: String,
    val sceneId: String,
    val acquiredDate: String,
    val resolutionM: Int,
    val status: String,
    val assetRoles: List<String>
)

internal data class WatchModule(
    val id: String, val title: String, val subtitle: String, val source: String,
    val explanation: String, val limitation: String, val status: String,
    val image: String? = null, val imageCaption: String = ""
)

internal val modules = listOf(
    WatchModule("topography","Topography & Relief","Mountains, plateaus and plains","Esri World Hillshade · multi-source","Hillshade uses light and shadow to reveal the shape of terrain. It helps identify ridges, valleys and broad landforms.","Hillshade is not an elevation-value map. A dark pixel does not automatically mean low elevation.","PARTIAL"),
    WatchModule("desertification","Vegetation & Desertification","Satellite vegetation conditions","Landsat 8/9 · NDVI · 30 m","NDVI compares red and near-infrared reflectance to describe vegetation greenness. Higher values often indicate denser green vegetation.","NDVI is not a direct desertification measurement. Season, soil, water, cloud and sensor differences affect the signal.","PUBLISHED",RAW+"assets/landsat-processing/LC08_L2SP_160032_20261026_02_T1_ndvi_preview.png","LANDSAT 8 · NDVI · 26 OCT 2026"),
    WatchModule("rivers","Rivers & Water Network","Mapped rivers, canals and streams","OpenStreetMap contributors · ODbL","Mapped river and canal lines provide geographic context for the Amu Darya, Murgap, Tejen and connected water networks.","Mapped lines are not live water-flow measurements and may be incomplete or outdated.","PARTIAL"),
    WatchModule("water","Groundwater & Surface Water","Historical surface-water patterns","JRC Global Surface Water · 1984–2024; WHYMAP","Surface-water occurrence shows where water was detected over a long historical record. Groundwater basin maps add regional hydrogeological context.","Historical occurrence is not today's water level. Regional groundwater maps do not measure local well depth.","PUBLISHED",RAW+"assets/landsat-processing/LC08_L2SP_160032_20261026_02_T1_mndwi_preview.png","LANDSAT 8 · MNDWI · 26 OCT 2026"),
    WatchModule("land-cover","Land Cover","Satellite land-cover classes","ESA WorldCover · 10 m · 2021","Land-cover classes distinguish broad surface types such as trees, grassland, cropland, built-up areas, bare ground and water.","This is a 2021 reference product, not a live land-cover map. Classification errors are possible.","PARTIAL"),
    WatchModule("geology","Geology & Fault Context","Geological units and mapped faults","GEM Global Active Faults · Macrostrat","Geological layers provide regional context about mapped rock units and known fault traces.","The fault layer is not a complete geological map and cannot forecast earthquakes. Map scales vary by location.","PARTIAL"),
    WatchModule("elevation-3d","3D Elevation","A sampled three-dimensional terrain model","Copernicus DEM GLO-30; GLO-90 fallback","A digital elevation model can reveal regional relief and the contrast between the Karakum lowlands and mountain regions.","The national mesh is simplified. Copernicus DEM is a surface model, not a bare-earth engineering survey.","PARTIAL"),
    WatchModule("caspian-coast","Caspian Coast","Historical coastal-water patterns","JRC Global Surface Water · 1984–2024","Long-term surface-water records can help explore where the Caspian shoreline and coastal wetlands have changed.","This is not a survey-grade, dated shoreline-retreat measurement. Tides, seasonality and water-level changes matter.","PARTIAL"),
    WatchModule("climate","Climate & Precipitation","Regional climate patterns","NASA GPM IMERG · ERA5-Land","Satellite precipitation estimates and reanalysis provide a regional view of rainfall and climate variability.","Reanalysis and satellite estimates are not the same as direct weather-station measurements.","PARTIAL"),
    WatchModule("change-detection","Geographic Change","Compare satellite observations over time","Landsat 8/9 · NDVI, NDMI, MNDWI and LST","Before-and-after products can reveal spectral differences across dates when images are co-registered and comparable.","A visual difference alone does not prove environmental change or its cause. Cloud and valid-pixel coverage matter.","PUBLISHED",RAW+"assets/landsat-processing/change/2026-09-24_2026-10-26_ndvi_comparison.png","LANDSAT DATE-PAIR · NDVI COMPARISON"),
    WatchModule("temperature","Land Surface Temperature","Daytime thermal patterns","Landsat ST_B10 · 30 m","Thermal imagery estimates the temperature of the land surface and can show spatial patterns across a scene.","Land-surface temperature is not air temperature and is not the temperature of the Darvaza fire.","PUBLISHED",RAW+"assets/landsat-processing/LC08_L2SP_160032_20261026_02_T1_lst_preview.png","LANDSAT 8 · SURFACE TEMPERATURE"),
    WatchModule("darvaza","Darvaza Crater Observatory","Satellite evidence around the gas crater","Landsat · Sentinel-1 · Sentinel-2 · VIIRS / MODIS","The project combines satellite observations, published raster products and a scientific field guide focused on the Darvaza gas crater.","Hotspot detections are not direct crater-temperature measurements. Candidate segmentation is not a validated crater boundary.","PROJECT CORE",RAW+"assets/crater-segmentation/S2B_MSIL2A_20261101T070029_R063_T40TFK_20261101T235140/candidate-preview.png","SENTINEL-2 · CANDIDATE PREVIEW · NOT A VALIDATED BOUNDARY")
)

internal data class LocaleCopy(val overview:String,val modules:String,val guide:String,val about:String,val eyebrow:String,val headline:String,val intro:String,val location:String,val observations:String,val processed:String,val rasters:String,val sources:String,val refresh:String,val explorer:String,val featured:String,val fieldGuide:String,val source:String,val meaning:String,val limitation:String,val openSite:String,val search:String,val all:String,val noImage:String)
internal val copy = mapOf(
    "EN" to LocaleCopy("Overview","Explorer","Crater guide","About","ENVIRONMENTAL INTELLIGENCE / 01","Darvaza\nEnvironmental Watch","A satellite-based view of environmental change around the Darvaza gas crater in the Karakum Desert.","40.2524° N  ·  58.4393° E","OBSERVATIONS","PROCESSED SCENES","RASTER ASSETS","DATA SOURCES","Refresh data","12 GEOGRAPHY MODULES","FEATURED EVIDENCE","FIELD GUIDE · GEOLOGY & ATMOSPHERE","DATA SOURCE","WHAT THE DATA SHOWS","SCIENTIFIC LIMIT","Open full observatory","Search modules…","All topics","No published raster preview for this topic yet."),
    "TR" to LocaleCopy("Genel Bakış","Keşfet","Krater rehberi","Hakkında","ÇEVRESEL İSTİHBARAT / 01","Darvaza\nÇevre Gözlemevi","Karakum Çölü'ndeki Darvaza gaz krateri çevresindeki çevresel değişimin uydu verileriyle incelenmesi.","40.252° K  ·  58.439° D","GÖZLEM","İŞLENEN SAHNELER","RASTER DOSYALARI","VERİ KAYNAĞI","Verileri yenile","12 COĞRAFYA MODÜLÜ","ÖNE ÇIKAN KANIT","SAHA REHBERİ · JEOLOJİ VE ATMOSFER","VERİ KAYNAĞI","VERİ NE GÖSTERİYOR?","BİLİMSEL SINIRLAMA","Tam gözlemevini aç","Modüllerde ara…","Tüm konular","Bu konu için yayımlanmış raster önizlemesi yok."),
    "TM" to LocaleCopy("Gysgaça syn","Gözleg","Krater gollanmasy","Taslama barada","DAŞKY GURŞAW BARLAGY / 01","Derweze\nDaşky Gurşaw Gözegçiligi","Garagum çölündäki Derweze gaz krateriniň töweregindäki üýtgeşmeleri hemra maglumatlary arkaly öwreniň.","40.252° D  ·  58.439° G","GÖZEGÇILIK","IŞLENEN SAHNALAR","RASTER FAÝLLARY","MAGLUMAT ÇEŞMELERI","Maglumaty täzele","12 GEOGRAFIK MODUL","ESASY SUBUTNAMA","MEÝDAN GOLLANMASY · GEOLOGIÝA WE ATMOSFERA","MAGLUMAT ÇEŞMESI","MAGLUMAT NÄME GÖRKEZÝÄR?","YLMA TAÝDAN ÇÄKLENME","Doly gözegçilik merkezini aç","Modullary gözle…","Ähli temalar","Bu tema üçin çap edilen raster deslapky şekili ýok."),
    "RU" to LocaleCopy("Обзор","Исследовать","Гид по кратеру","О проекте","ЭКОЛОГИЧЕСКИЙ МОНИТОРИНГ / 01","Дарваза\nЭкологическая обсерватория","Спутниковое наблюдение за изменениями окружающей среды вокруг газового кратера Дарваза в пустыне Каракумы.","40.252° с. ш. · 58.439° в. д.","НАБЛЮДЕНИЯ","ОБРАБОТАННЫЕ СЦЕНЫ","РАСТРОВЫЕ ФАЙЛЫ","ИСТОЧНИКИ ДАННЫХ","Обновить данные","12 ГЕОГРАФИЧЕСКИХ МОДУЛЕЙ","КЛЮЧЕВЫЕ ДАННЫЕ","ПОЛЕВОЙ СПРАВОЧНИК · ГЕОЛОГИЯ И АТМОСФЕРА","ИСТОЧНИК ДАННЫХ","ЧТО ПОКАЗЫВАЮТ ДАННЫЕ","НАУЧНЫЕ ОГРАНИЧЕНИЯ","Открыть обсерваторию","Поиск модулей…","Все темы","Для этой темы пока нет опубликованного растрового изображения.")
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = android.graphics.Color.rgb(17,25,22)
        window.navigationBarColor = android.graphics.Color.rgb(17,25,22)
        val prefs = getSharedPreferences("darvaza_native", MODE_PRIVATE)
        val cached = prefs.getString("manifest", null)
        setContent {
            var data by remember { mutableStateOf(cached?.let { markOfflineSnapshot(parseManifest(it)) } ?: WatchData()) }
            var loading by remember { mutableStateOf(false) }
            var tab by remember { mutableIntStateOf(0) }
            var selected by remember { mutableStateOf<WatchModule?>(null) }
            var language by remember { mutableStateOf(prefs.getString("language","EN") ?: "EN") }
            val scope = rememberCoroutineScope()
            val c = copy[language] ?: copy.getValue("EN")
            BackHandler(enabled = selected != null) { selected = null }
            suspend fun sync() {
                loading = true
                val result = withContext(Dispatchers.IO) { fetchManifest() }
                if (result != null) { prefs.edit().putString("manifest",result).apply(); data = parseManifest(result) }
                else data = markOfflineSnapshot(data)
                loading = false
            }
            LaunchedEffect(Unit) { sync() }
            MaterialTheme(colorScheme = darkColorScheme(primary=Gold, secondary=Sage, background=Ink, surface=SurfaceA, onBackground=TextMain, onSurface=TextMain)) {
                Surface(Modifier.fillMaxSize(), color=Ink) {
                    Column {
                        if (selected != null) ModuleDetail(selected!!, c, language, { selected=null })
                        else {
                            TopBar(language, { language=it; prefs.edit().putString("language",it).apply() }, loading) { scope.launch { sync() } }
                            when(tab) {
                                0 -> OverviewScreen(data,c,language,loading,Modifier.weight(1f),{ scope.launch { sync() } },{ tab=1 })
                                1 -> MapScreen(c,language,Modifier.weight(1f),{ selected=it })
                                2 -> ExplorerScreen(c,language,Modifier.weight(1f),{ selected=it })
                                3 -> GuideScreen(c,language,Modifier.weight(1f))
                                else -> AboutScreen(data,c,language,Modifier.weight(1f))
                            }
                            NavigationBar(containerColor=SurfaceA, contentColor=Gold, tonalElevation=0.dp) {
                                listOf(c.overview,tx(language,"Field map"),c.modules,c.guide,c.about).forEachIndexed { i,label ->
                                    NavigationBarItem(selected=tab==i,onClick={tab=i},icon={ Icon(when(i){0->Icons.Default.Dashboard;1->Icons.Default.Map;2->Icons.Default.Public;3->Icons.Default.LocalFireDepartment;else->Icons.Default.Info},null) },label={Text(label,maxLines=1,fontSize=10.sp)},colors=NavigationBarItemDefaults.colors(selectedIconColor=Gold,selectedTextColor=Gold,indicatorColor=SurfaceB,unselectedIconColor=Dim,unselectedTextColor=Dim))
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable private fun TopBar(language:String,onLanguage:(String)->Unit,loading:Boolean,onRefresh:()->Unit) {
    Row(Modifier.fillMaxWidth().background(SurfaceA).padding(horizontal=16.dp, vertical=12.dp),verticalAlignment=Alignment.CenterVertically) {
        Box(Modifier.size(38.dp).clip(RoundedCornerShape(10.dp)).background(Color(0xFF21352A)),contentAlignment=Alignment.Center) {
            Icon(Icons.Default.CameraAlt,contentDescription=null,tint=Gold,modifier=Modifier.size(23.dp))
        }
        Spacer(Modifier.width(10.dp))
        Column(Modifier.weight(1f),verticalArrangement=Arrangement.spacedBy(1.dp)) {
            Text("DARVAZA WATCH",fontSize=12.sp,fontWeight=FontWeight.ExtraBold,letterSpacing=2.sp,color=TextMain)
            Text(tx(language,"ENVIRONMENTAL OBSERVATORY"),fontSize=8.sp,letterSpacing=1.1.sp,color=Dim)
        }
        Row(horizontalArrangement=Arrangement.spacedBy(2.dp),modifier=Modifier.clip(RoundedCornerShape(8.dp)).background(Ink).padding(3.dp).selectableGroup()) {
            listOf("EN","TM","TR","RU").forEach { code ->
                Box(
                    modifier=Modifier.sizeIn(minWidth=40.dp,minHeight=40.dp)
                        .clip(RoundedCornerShape(5.dp))
                        .background(if(language==code) SurfaceB else Color.Transparent)
                        .selectable(selected=language==code,role=Role.RadioButton,onClick={onLanguage(code)}),
                    contentAlignment=Alignment.Center
                ) {
                    Text(code,fontSize=9.sp,fontWeight=FontWeight.Bold,color=if(language==code) Gold else Muted)
                }
            }
        }
        IconButton(onClick=onRefresh,enabled=!loading) {
            if(loading) CircularProgressIndicator(Modifier.size(19.dp),color=Gold,strokeWidth=2.dp) else Icon(Icons.Default.Sync,null,tint=Gold)
        }
    }
}

@Composable private fun OverviewScreen(data:WatchData,c:LocaleCopy,language:String,loading:Boolean,modifier:Modifier,onRefresh:()->Unit,onExplore:()->Unit) {
    val context= LocalContext.current
    LazyColumn(modifier,contentPadding=PaddingValues(bottom=22.dp),verticalArrangement=Arrangement.spacedBy(15.dp)) {
        item {
            Column(Modifier.padding(start=18.dp,end=18.dp,top=24.dp)) {
                Text(c.eyebrow,color=Gold,fontSize=9.sp,letterSpacing=1.4.sp,fontWeight=FontWeight.SemiBold)
                Spacer(Modifier.height(12.dp))
                Text(c.headline,color=TextMain,fontSize=34.sp,lineHeight=38.sp,fontWeight=FontWeight.Bold,letterSpacing=(-1.2).sp)
                Spacer(Modifier.height(10.dp))
                Text(c.intro,color=Muted,fontSize=13.sp,lineHeight=20.sp)
                Spacer(Modifier.height(14.dp))
                Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                    Icon(Icons.Default.LocationOn,null,tint=Gold,modifier=Modifier.size(17.dp))
                    Text(c.location+"  ·  "+tx(language,"TURKMENISTAN"),color=Muted,fontSize=9.sp,letterSpacing=.7.sp)
                }
            }
        }
        item {
            Card(Modifier.fillMaxWidth().padding(horizontal=16.dp),shape=RoundedCornerShape(14.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
                Column {
                    EvidenceImage(model=RAW+"assets/crater-segmentation/S2B_MSIL2A_20261101T070029_R063_T40TFK_20261101T235140/candidate-preview.png",description=tx(language,"Sentinel-2 candidate preview from the Darvaza project"),language=language,modifier=Modifier.fillMaxWidth().height(210.dp).background(Color(0xFF0B100D)),contentScale=ContentScale.Fit)
                    Row(Modifier.fillMaxWidth().padding(horizontal=13.dp,vertical=11.dp),verticalAlignment=Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text(tx(language,"THE DARVAZA GAS CRATER")+" · SENTINEL-2",color=Gold,fontSize=9.sp,fontWeight=FontWeight.Bold,letterSpacing=1.sp)
                            Text(tx(language,"Candidate scene preview · not a validated crater boundary"),color=Muted,fontSize=10.sp)
                        }
                        Icon(Icons.Default.SatelliteAlt,null,tint=Gold)
                    }
                }
            }
        }
        item {
            Column(Modifier.padding(horizontal=16.dp),verticalArrangement=Arrangement.spacedBy(8.dp)) {
                Text(tx(language,"OBSERVATORY SNAPSHOT"),color=Dim,fontSize=9.sp,letterSpacing=1.5.sp,fontWeight=FontWeight.Bold)
                Row(horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                    MetricTile(c.observations,formatCount(language,data.observations),Icons.Default.Satellite,Modifier.weight(1f))
                    MetricTile(c.processed,formatCount(language,data.processed),Icons.Default.TaskAlt,Modifier.weight(1f))
                }
                Row(horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                    MetricTile(c.rasters,formatCount(language,data.assets),Icons.Default.Layers,Modifier.weight(1f))
                    MetricTile(c.sources,formatCount(language,data.sources),Icons.Default.Storage,Modifier.weight(1f))
                }
            }
        }
        item {
            Card(Modifier.fillMaxWidth().padding(horizontal=16.dp),shape=RoundedCornerShape(13.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
                Column(Modifier.padding(14.dp),verticalArrangement=Arrangement.spacedBy(8.dp)) {
                    Row(verticalAlignment=Alignment.CenterVertically) {
                        Box(Modifier.size(8.dp).clip(CircleShape).background(if(isLiveCatalogueConnected(data)) Sage else Gold))
                        Spacer(Modifier.width(8.dp))
                        Text(when { data.isOffline -> tx(language,"OFFLINE · SAVED SNAPSHOT"); data.isSample -> tx(language,"SAMPLE DATASET"); data.isStale -> tx(language,"STALE CATALOGUE SNAPSHOT"); data.observations>0 -> tx(language,"RECENT PUBLISHED SNAPSHOT"); else -> tx(language,"CATALOGUE SNAPSHOT") },color=if(hasFreshPublishedCatalogue(data) && !data.isOffline) Sage else Gold,fontSize=9.sp,fontWeight=FontWeight.Bold,letterSpacing=.8.sp)
                    }
                    Text(tx(language,data.note),color=Muted,fontSize=12.sp,lineHeight=18.sp)
                    Text(tx(language,"LAST SNAPSHOT  ·  ")+formatSnapshotDate(language,data.generatedAt),color=Dim,fontSize=9.sp)
                    OutlinedButton(onClick=onRefresh,enabled=!loading,modifier=Modifier.fillMaxWidth(),colors=ButtonDefaults.outlinedButtonColors(contentColor=Gold),border=BorderStroke(1.dp,Line)) {
                        Icon(Icons.Default.Refresh,null,modifier=Modifier.size(16.dp)); Spacer(Modifier.width(8.dp)); Text(c.refresh,fontSize=11.sp)
                    }
                }
            }
        }
        if(data.recentObservations.isNotEmpty()) {
            item {
                Column(Modifier.padding(horizontal=16.dp),verticalArrangement=Arrangement.spacedBy(5.dp)) {
                    Text(tx(language,"RECENT OBSERVATIONS"),color=Gold,fontSize=9.sp,letterSpacing=1.2.sp,fontWeight=FontWeight.Bold)
                    Text(tx(language,"Latest dated entries from the published catalogue. Discovery-only records are not processed measurements."),color=Muted,fontSize=11.sp,lineHeight=16.sp)
                }
            }
            items(data.recentObservations,key={ "recent-observation-"+it.id }) { observation ->
                Card(Modifier.fillMaxWidth().padding(horizontal=16.dp),shape=RoundedCornerShape(11.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
                    Column(Modifier.padding(12.dp),verticalArrangement=Arrangement.spacedBy(6.dp)) {
                        Row(verticalAlignment=Alignment.CenterVertically) {
                            Column(Modifier.weight(1f),verticalArrangement=Arrangement.spacedBy(3.dp)) {
                                Text(observation.sourceName.uppercase(),color=Gold,fontSize=9.sp,fontWeight=FontWeight.Bold)
                                Text(observation.sceneId,color=TextMain,fontSize=10.sp,lineHeight=14.sp,maxLines=2,overflow=TextOverflow.Ellipsis)
                            }
                            Text(tx(language,observation.status),color=if(observation.status=="RASTER ASSET AVAILABLE") Sage else Muted,fontSize=8.sp,fontWeight=FontWeight.Bold,maxLines=2)
                        }
                        Row(horizontalArrangement=Arrangement.spacedBy(12.dp),verticalAlignment=Alignment.CenterVertically) {
                            Text(observation.acquiredDate,color=Muted,fontSize=9.sp)
                            if(observation.resolutionM>0) Text(tx(language,"RESOLUTION")+": "+observation.resolutionM+" m",color=Dim,fontSize=9.sp)
                        }
                        if(observation.assetRoles.isNotEmpty()) Text(tx(language,"ASSETS")+": "+observation.assetRoles.joinToString(", "),color=Dim,fontSize=9.sp)
                    }
                }
            }
        }
        item {
            Row(Modifier.fillMaxWidth().padding(horizontal=16.dp),verticalAlignment=Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text(c.featured,color=Gold,fontSize=9.sp,letterSpacing=1.3.sp,fontWeight=FontWeight.Bold)
                    Text(tx(language,"12 geographic themes · one observatory"),color=TextMain,fontSize=17.sp,fontWeight=FontWeight.SemiBold)
                }
                TextButton(onClick=onExplore){Text(tx(language,"EXPLORE  →"),color=Gold,fontSize=10.sp)}
            }
        }
        item {
            Row(Modifier.fillMaxWidth().padding(horizontal=16.dp),horizontalArrangement=Arrangement.spacedBy(9.dp)) {
                QuickFeature("12",tx(language,"Geography topics"),Icons.Default.Public,Modifier.weight(1f))
                QuickFeature("4",tx(language,"Languages"),Icons.Default.Translate,Modifier.weight(1f))
                QuickFeature("DATA",tx(language,"Data catalogue"),Icons.Default.CloudSync,Modifier.weight(1f))
            }
        }
        item {
            Card(Modifier.fillMaxWidth().padding(horizontal=16.dp).clickable { context.startActivity(Intent(Intent.ACTION_VIEW,Uri.parse(SITE+"#country-explorer"))) },shape=RoundedCornerShape(13.dp),colors=CardDefaults.cardColors(containerColor=SurfaceB),border=BorderStroke(1.dp,Line)) {
                Row(Modifier.padding(15.dp),verticalAlignment=Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(tx(language,"FULL INTERACTIVE OBSERVATORY"),color=Gold,fontSize=9.sp,fontWeight=FontWeight.Bold,letterSpacing=1.sp)
                        Text(tx(language,"Open the live maps, 3D terrain and analysis workspace."),color=TextMain,fontSize=12.sp)
                    }
                    Icon(Icons.Default.OpenInNew,null,tint=Gold)
                }
            }
        }
    }
}


@Composable private fun EvidenceImage(
    model:Any?,
    description:String,
    language:String,
    modifier:Modifier,
    contentScale:ContentScale
) {
    SubcomposeAsyncImage(
        model=model,
        contentDescription=description,
        modifier=modifier,
        contentScale=contentScale
    ) {
        when (painter.state) {
            is AsyncImagePainter.State.Loading -> ImageStatePlaceholder(language,"LOADING PUBLISHED IMAGE")
            is AsyncImagePainter.State.Error -> ImageStatePlaceholder(language,"PREVIEW UNAVAILABLE")
            else -> SubcomposeAsyncImageContent()
        }
    }
}

@Composable private fun ImageStatePlaceholder(language:String,label:String) {
    Box(Modifier.fillMaxSize().background(SurfaceB),contentAlignment=Alignment.Center) {
        Column(horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.spacedBy(7.dp),modifier=Modifier.padding(12.dp)) {
            Icon(if(label=="PREVIEW UNAVAILABLE") Icons.Default.BrokenImage else Icons.Default.ImageSearch,null,tint=Muted,modifier=Modifier.size(24.dp))
            Text(tx(language,label),color=Muted,fontSize=9.sp,fontWeight=FontWeight.Bold,letterSpacing=.7.sp)
        }
    }
}

@Composable private fun MetricTile(label:String,value:String,icon: androidx.compose.ui.graphics.vector.ImageVector,modifier:Modifier) {
    Card(modifier,shape=RoundedCornerShape(11.dp),colors=CardDefaults.cardColors(containerColor=SurfaceB),border=BorderStroke(1.dp,Line)) {
        Column(Modifier.padding(12.dp),verticalArrangement=Arrangement.spacedBy(5.dp)) {
            Row(verticalAlignment=Alignment.CenterVertically) { Icon(icon,null,tint=Gold,modifier=Modifier.size(14.dp)); Spacer(Modifier.width(5.dp)); Text(label,color=Muted,fontSize=8.sp,fontWeight=FontWeight.Bold,maxLines=1,overflow=TextOverflow.Ellipsis) }
            Text(value,color=TextMain,fontSize=25.sp,fontWeight=FontWeight.Bold)
        }
    }
}
@Composable private fun QuickFeature(value:String,label:String,icon:androidx.compose.ui.graphics.vector.ImageVector,modifier:Modifier) {
    Card(modifier,shape=RoundedCornerShape(10.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
        Column(Modifier.padding(11.dp),verticalArrangement=Arrangement.spacedBy(5.dp)) {
            Icon(icon,null,tint=Gold,modifier=Modifier.size(16.dp)); Text(value,color=TextMain,fontSize=16.sp,fontWeight=FontWeight.Bold); Text(label,color=Muted,fontSize=9.sp)
        }
    }
}



internal fun formatCount(language:String,value:Int):String {
    val locale = when(language) {
        "TR" -> Locale.forLanguageTag("tr-TR")
        "TM" -> Locale.forLanguageTag("tk-TM")
        "RU" -> Locale.forLanguageTag("ru-RU")
        else -> Locale.UK
    }
    return NumberFormat.getIntegerInstance(locale).format(value)
}

internal fun formatSnapshotDate(language:String,raw:String):String {
    val instant = runCatching { Instant.parse(raw) }.getOrNull() ?: return raw
    val locale = when(language) {
        "TR" -> Locale.forLanguageTag("tr-TR")
        "TM" -> Locale.forLanguageTag("tk-TM")
        "RU" -> Locale.forLanguageTag("ru-RU")
        else -> Locale.UK
    }
    return DateTimeFormatter.ofPattern("d MMM yyyy · HH:mm 'UTC'",locale)
        .withZone(ZoneOffset.UTC).format(instant)
}

internal fun nativeTileUrl(layer:String, zoom:Int, x:Int, y:Int):String? = when(layer) {
    "hillshade" -> "https://services.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer/tile/$zoom/$y/$x"
    "water" -> "https://storage.googleapis.com/water-world/tiles2024/occurrence/$zoom/$x/$y.png"
    "geology" -> "https://tiles.macrostrat.org/carto/$zoom/$x/$y.png"
    else -> null
}

private class DarvazaTileSource(
    private val layer:String,
    name:String,
    maxZoom:Int,
    extension:String
) : OnlineTileSourceBase(name,0,maxZoom,256,extension,arrayOf("")) {
    override fun getTileURLString(tileIndex:Long):String =
        nativeTileUrl(layer,MapTileIndex.getZoom(tileIndex),MapTileIndex.getX(tileIndex),MapTileIndex.getY(tileIndex)).orEmpty()
}

private fun createNativeLayerOverlay(context:android.content.Context,layer:String):TilesOverlay? {
    val source = when(layer) {
        "hillshade" -> DarvazaTileSource("hillshade","Darvaza-Esri-Hillshade",17,".jpg")
        "water" -> DarvazaTileSource("water","Darvaza-JRC-Water-Occurrence",13,".png")
        "geology" -> DarvazaTileSource("geology","Darvaza-Macrostrat-Geology",16,".png")
        else -> return null
    }
    return TilesOverlay(MapTileProviderBasic(context,source),context)
}

internal fun matchesModuleFilter(module: WatchModule, filter: String): Boolean =
    filter == "ALL" || module.status == filter

private fun localizeModule(m:WatchModule,language:String):WatchModule = m.copy(
    title=tx(language,m.title), subtitle=tx(language,m.subtitle), source=tx(language,m.source),
    explanation=tx(language,m.explanation), limitation=tx(language,m.limitation),
    status=tx(language,m.status), imageCaption=tx(language,m.imageCaption)
)

@Composable private fun ExplorerScreen(c:LocaleCopy,language:String,modifier:Modifier,onSelect:(WatchModule)->Unit) {
    var query by remember { mutableStateOf("") }
    var filter by remember { mutableStateOf("ALL") }
    val filtered=modules.map { original -> localizeModule(original,language) to original }
        .filter { (shown,original) ->
            (shown.title+" "+shown.subtitle+" "+shown.source+" "+shown.id).contains(query,true) &&
                matchesModuleFilter(original,filter)
        }.map { it.first }
    LazyColumn(modifier,contentPadding=PaddingValues(bottom=20.dp),verticalArrangement=Arrangement.spacedBy(11.dp)) {
        item {
            Column(Modifier.padding(start=17.dp,end=17.dp,top=20.dp),verticalArrangement=Arrangement.spacedBy(7.dp)) {
                Text(tx(language,"NATIONAL GEOGRAPHY WORKSPACE"),color=Gold,fontSize=9.sp,letterSpacing=1.4.sp)
                Text(c.modules,color=TextMain,fontSize=28.sp,fontWeight=FontWeight.Bold)
                Text(tx(language,"A guided atlas of Turkmenistan. Open a topic to see its evidence, source, interpretation and scientific limits."),color=Muted,fontSize=12.sp,lineHeight=18.sp)
                OutlinedTextField(value=query,onValueChange={query=it},modifier=Modifier.fillMaxWidth(),placeholder={Text(c.search,fontSize=12.sp)},leadingIcon={Icon(Icons.Default.Search,null)},singleLine=true,colors=OutlinedTextFieldDefaults.colors(focusedBorderColor=Gold,unfocusedBorderColor=Line,focusedTextColor=TextMain,unfocusedTextColor=TextMain,focusedLeadingIconColor=Gold,unfocusedLeadingIconColor=Muted))
                Row(horizontalArrangement=Arrangement.spacedBy(6.dp)) {
                    listOf("ALL","PUBLISHED","PARTIAL").forEach { tag ->
                        FilterChip(selected=filter==tag,onClick={filter=tag},label={Text(if(tag=="ALL") c.all else tx(language,tag),fontSize=9.sp)},colors=FilterChipDefaults.filterChipColors(selectedContainerColor=SurfaceB,selectedLabelColor=Gold, labelColor=Muted),border=FilterChipDefaults.filterChipBorder(enabled=true,selected=filter==tag,borderColor=Line,selectedBorderColor=Gold))
                    }
                }
            }
        }
        items(filtered,key={it.id}) { module ->
            Card(Modifier.fillMaxWidth().padding(horizontal=16.dp).clickable{onSelect(module)},shape=RoundedCornerShape(13.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
                Column {
                    if(module.image!=null) EvidenceImage(model=module.image,description=module.imageCaption,language=language,modifier=Modifier.fillMaxWidth().height(150.dp).background(Color(0xFF0B100D)),contentScale=ContentScale.Fit)
                    Row(Modifier.padding(13.dp),verticalAlignment=Alignment.CenterVertically) {
                        Column(Modifier.weight(1f),verticalArrangement=Arrangement.spacedBy(4.dp)) {
                            Text(module.title,color=TextMain,fontSize=15.sp,fontWeight=FontWeight.SemiBold)
                            Text(module.subtitle,color=Muted,fontSize=10.sp)
                            Text(module.source,color=Dim,fontSize=9.sp,maxLines=1,overflow=TextOverflow.Ellipsis)
                        }
                        Column(horizontalAlignment=Alignment.End,verticalArrangement=Arrangement.spacedBy(7.dp)) {
                            Text(module.status,color=if(module.status==tx(language,"PUBLISHED")) Sage else Gold,fontSize=8.sp,fontWeight=FontWeight.Bold)
                            Icon(Icons.Default.ArrowForward,null,tint=Gold)
                        }
                    }
                }
            }
        }
        if(filtered.isEmpty()) item { Text(tx(language,"No matching geography topic."),Modifier.padding(20.dp),color=Muted) }
    }
}

@Composable private fun ModuleDetail(module:WatchModule,c:LocaleCopy,language:String,onBack:()->Unit) {
    val context=LocalContext.current
    LazyColumn(Modifier.fillMaxSize(),contentPadding=PaddingValues(bottom=24.dp),verticalArrangement=Arrangement.spacedBy(13.dp)) {
        item { TextButton(onClick=onBack,modifier=Modifier.padding(start=7.dp,top=7.dp)){Icon(Icons.Default.ArrowBack,null);Spacer(Modifier.width(5.dp));Text(c.modules)} }
        item {
            Column(Modifier.padding(horizontal=17.dp),verticalArrangement=Arrangement.spacedBy(7.dp)) {
                Text(tx(language,"TURKMENISTAN EXPLORER  /  ")+module.id.uppercase(),color=Gold,fontSize=9.sp,letterSpacing=1.1.sp)
                Text(module.title,color=TextMain,fontSize=29.sp,lineHeight=33.sp,fontWeight=FontWeight.Bold)
                Text(module.subtitle,color=Muted,fontSize=13.sp)
            }
        }
        if(module.image!=null) item {
            Card(Modifier.fillMaxWidth().padding(horizontal=16.dp),shape=RoundedCornerShape(12.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
                Column {
                    EvidenceImage(model=module.image,description=module.imageCaption,language=language,modifier=Modifier.fillMaxWidth().height(205.dp),contentScale=ContentScale.Fit)
                    Text(module.imageCaption,Modifier.padding(11.dp),color=Gold,fontSize=9.sp,letterSpacing=.5.sp)
                }
            }
        } else item {
            Card(Modifier.fillMaxWidth().padding(horizontal=16.dp),shape=RoundedCornerShape(12.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
                Column(Modifier.padding(16.dp),verticalArrangement=Arrangement.spacedBy(7.dp)) {
                    Icon(Icons.Default.Map,null,tint=Gold,modifier=Modifier.size(25.dp))
                    Text(tx(language,"MAP LAYER / DATA VIEW"),color=Gold,fontSize=9.sp,fontWeight=FontWeight.Bold,letterSpacing=1.sp)
                    Text(tx(language,"Open the live geographic workspace to inspect this layer on the interactive map."),color=Muted,fontSize=12.sp)
                }
            }
        }
        item { DetailPanel(c.source,module.source,language,Icons.Default.Storage) }
        item { DetailPanel(c.meaning,module.explanation,language,Icons.Default.Visibility) }
        item { DetailPanel(c.limitation,module.limitation,language,Icons.Default.Info) }
        item { LayerLegend(module.id,language) }
        item {
            Card(Modifier.fillMaxWidth().padding(horizontal=16.dp),shape=RoundedCornerShape(12.dp),colors=CardDefaults.cardColors(containerColor=SurfaceB),border=BorderStroke(1.dp,Gold.copy(alpha=.35f))) {
                Column(Modifier.padding(14.dp),verticalArrangement=Arrangement.spacedBy(7.dp)) {
                    Text(tx(language,"EVIDENCE STATUS  ·  ")+module.status,color=Gold,fontSize=9.sp,fontWeight=FontWeight.Bold)
                    Text(tx(language,"A catalogue entry or image preview is not, by itself, an independently validated environmental measurement."),color=Muted,fontSize=11.sp,lineHeight=17.sp)
                }
            }
        }
        item {
            Button(onClick={context.startActivity(Intent(Intent.ACTION_VIEW,Uri.parse(SITE+"#country-explorer")))},modifier=Modifier.fillMaxWidth().padding(horizontal=16.dp),colors=ButtonDefaults.buttonColors(containerColor=Gold,contentColor=Ink),shape=RoundedCornerShape(9.dp)) {
                Text(c.openSite,fontWeight=FontWeight.Bold,fontSize=11.sp);Spacer(Modifier.width(7.dp));Icon(Icons.Default.OpenInNew,null,modifier=Modifier.size(16.dp))
            }
        }
    }
}

@Composable private fun DetailPanel(title:String,body:String,language:String,icon:androidx.compose.ui.graphics.vector.ImageVector) {
    Card(Modifier.fillMaxWidth().padding(horizontal=16.dp),shape=RoundedCornerShape(12.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
        Row(Modifier.padding(14.dp),horizontalArrangement=Arrangement.spacedBy(11.dp)) {
            Icon(icon,null,tint=Gold,modifier=Modifier.size(19.dp))
            Column(verticalArrangement=Arrangement.spacedBy(5.dp)) { Text(tx(language,title),color=Gold,fontSize=9.sp,fontWeight=FontWeight.Bold,letterSpacing=.8.sp);Text(tx(language,body),color=TextMain,fontSize=12.sp,lineHeight=18.sp) }
        }
    }
}

@Composable private fun LayerLegend(id:String,language:String) {
    val entries=when(id) {
        "desertification" -> listOf(Color(0xFF8B4513) to "< 0.0 · water / non-vegetated",Color(0xFFD97706) to "0.0–0.2 · very sparse",Color(0xFFFACC15) to "0.2–0.4 · sparse vegetation",Color(0xFF84CC16) to "0.4–0.6 · moderate vegetation",Color(0xFF166534) to "> 0.6 · dense green vegetation")
        "water" -> listOf(Color(0xFF8B5E3C) to "≤ 0 · often non-water",Color(0xFF38BDF8) to "> 0 · often open water")
        "temperature" -> listOf(Color(0xFF2563EB) to "Cooler surface",Color(0xFFFDE047) to "Intermediate surface",Color(0xFFDC2626) to "Warmer surface")
        else -> emptyList()
    }
    if(entries.isNotEmpty()) Card(Modifier.fillMaxWidth().padding(horizontal=16.dp),shape=RoundedCornerShape(12.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
        Column(Modifier.padding(14.dp),verticalArrangement=Arrangement.spacedBy(9.dp)) {
            Text(tx(language,"COLOUR READING GUIDE · COMMON CONVENTION"),color=Gold,fontSize=9.sp,fontWeight=FontWeight.Bold,letterSpacing=.8.sp)
            entries.forEach { (colour,label) ->
                Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(9.dp)) {
                    Box(Modifier.size(18.dp).clip(RoundedCornerShape(4.dp)).background(colour).border(1.dp,Line,RoundedCornerShape(4.dp)))
                    Text(tx(language,label),color=TextMain,fontSize=11.sp)
                }
            }
            Text(tx(language,"Illustrative interpretation only. The published raster's own colour bar, units and processing notes take priority; palettes may differ."),color=Dim,fontSize=10.sp,lineHeight=15.sp)
        }
    }
}

@Composable private fun GuideScreen(c:LocaleCopy,language:String,modifier:Modifier) {
    val context=LocalContext.current
    LazyColumn(modifier,contentPadding=PaddingValues(bottom=24.dp),verticalArrangement=Arrangement.spacedBy(12.dp)) {
        item {
            Column(Modifier.padding(start=17.dp,end=17.dp,top=21.dp),verticalArrangement=Arrangement.spacedBy(8.dp)) {
                Text(c.fieldGuide,color=Gold,fontSize=9.sp,letterSpacing=1.3.sp)
                Text(tx(language,"The Darvaza Gas Crater"),color=TextMain,fontSize=28.sp,fontWeight=FontWeight.Bold)
                Text(tx(language,"What is known, what satellites have measured, and what remains uncertain."),color=Muted,fontSize=12.sp,lineHeight=18.sp)
            }
        }
        item {
            EvidenceImage(model=RAW+"assets/crater-segmentation/S2A_MSIL2A_20260929T070321_R063_T40TFK_20260929T103026/candidate-preview.png",description=tx(language,"Sentinel-2 candidate preview"),language=language,modifier=Modifier.fillMaxWidth().padding(horizontal=16.dp).aspectRatio(16f/9f).background(Color(0xFF0B100D)).clip(RoundedCornerShape(12.dp)),contentScale=ContentScale.Fit)
        }
        item { DetailPanel("01 · WHAT IS IT?","A large gas crater in Turkmenistan's Karakum Desert. Natural gas reaches the surface and burns. It is not a volcano. Published descriptions give approximate dimensions of 60–70 metres wide and about 30 metres deep; these are not a new survey.",language,Icons.Default.Public) }
        item { DetailPanel("02 · HOW DID IT FORM?","The best-known explanation links the crater to Soviet-era gas exploration and a ground collapse above an underground cavity. The full event is not documented consistently in public records.",language,Icons.Default.Landscape) }
        item { DetailPanel("03 · WHEN DID IT FORM?","Accounts cite both 1963 and 1971. A Landsat image confirms the crater existed by 25 October 1972, but does not establish its exact formation date.",language,Icons.Default.History) }
        item { DetailPanel("04 · WHEN DID THE FIRE START?","A 2026 satellite study found no clear sign of lasting fire in an image from 20 September 1987 and signs of burning in an image from 27 February 1988. This bounds the start of the long-lasting fire; it does not identify an exact day.",language,Icons.Default.LocalFireDepartment) }
        item { DetailPanel("05 · WHAT HAVE SATELLITES FOUND?","A 2026 study identified 44 methane plumes between 2020 and 2025. Estimated release rates for those observed plumes were about 1–3 tonnes per hour. A plume is gas carried by wind, not a direct image of the underground reservoir.",language,Icons.Default.SatelliteAlt) }
        item { DetailPanel("06 · METHANE ESTIMATE","The study estimated about 71,000 ± 21,000 tonnes of methane released during 2020–2025. This is an estimate with uncertainty, not an exact count.",language,Icons.Default.Science) }
        item { DetailPanel("07 · WHAT REMAINS UNKNOWN?","The exact collapse history, underground gas pathways, gas flow through each opening, and long-term outcome of gas-control efforts remain incompletely documented.",language,Icons.Default.HelpOutline) }
        item { DetailPanel("SCIENTIFIC LIMIT","Controlling a gas crater is a specialist industrial problem. This guide is educational, not instructions for approaching or intervening at the crater.",language,Icons.Default.Warning) }
        item {
            Button(onClick={context.startActivity(Intent(Intent.ACTION_VIEW,Uri.parse("https://doi.org/10.1029/2025GL120321")))},modifier=Modifier.fillMaxWidth().padding(horizontal=16.dp),colors=ButtonDefaults.buttonColors(containerColor=Gold,contentColor=Ink)) { Text(tx(language,"OPEN 2026 SATELLITE STUDY  ↗"),fontWeight=FontWeight.Bold,fontSize=10.sp) }
        }
    }
}

@Composable private fun AboutScreen(data:WatchData,c:LocaleCopy,language:String,modifier:Modifier) {
    val context=LocalContext.current
    LazyColumn(modifier,contentPadding=PaddingValues(18.dp),verticalArrangement=Arrangement.spacedBy(12.dp)) {
        item { Text(tx(language,"THE PROJECT"),color=Gold,fontSize=9.sp,letterSpacing=1.5.sp);Text("Darvaza Watch",color=TextMain,fontSize=30.sp,fontWeight=FontWeight.Bold);Text(tx(language,"An environmental observatory focused on the Darvaza gas crater and a geographic explorer for Turkmenistan."),color=Muted,fontSize=13.sp,lineHeight=19.sp) }
        item { DetailPanel("PROJECT PRINCIPLE","Discovery is not analysis. Satellite catalogue records identify available scenes; processing, quality control, uncertainty estimation and independent validation are needed before publishing environmental measurements.",language,Icons.Default.Science) }
        item { DetailPanel("DATA CATALOGUE","The app reads the published manifest from Hugging Face with a GitHub raw fallback and caches the last successful response on the device.",language,Icons.Default.CloudSync) }
        item {
            Card(Modifier.fillMaxWidth(),shape=RoundedCornerShape(12.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
                Column(Modifier.padding(14.dp),verticalArrangement=Arrangement.spacedBy(8.dp)) {
                    Text(tx(language,"PUBLISHED DATA SOURCES"),color=Gold,fontSize=9.sp,fontWeight=FontWeight.Bold,letterSpacing=.9.sp)
                    if(data.sourceDetails.isEmpty()) Text(tx(language,"No source metadata is available in this catalogue snapshot."),color=Muted,fontSize=11.sp)
                    else data.sourceDetails.forEach { detail -> Text(localizeSourceDetail(language,detail),color=TextMain,fontSize=11.sp,lineHeight=16.sp) }
                }
            }
        }
        item { DetailPanel("OFFLINE BEHAVIOUR","The last successfully downloaded catalogue remains available offline. Live maps and large raster datasets still require a network connection.",language,Icons.Default.CloudOff) }
        item { DetailPanel("SOURCE CODE","github.com/Emir731/Darvaza-Data",language,Icons.Default.Code) }
        item {
            OutlinedButton(onClick={context.startActivity(Intent(Intent.ACTION_VIEW,Uri.parse("https://github.com/Emir731/Darvaza-Data")))},modifier=Modifier.fillMaxWidth(),colors=ButtonDefaults.outlinedButtonColors(contentColor=Gold),border=BorderStroke(1.dp,Line)) { Text(tx(language,"OPEN SOURCE REPOSITORY ↗")) }
        }
    }
}

@Composable private fun MapScreen(c:LocaleCopy,language:String,modifier:Modifier,onSelect:(WatchModule)->Unit) {
    val context=LocalContext.current
    var activeLayer by remember { mutableStateOf("base") }
    val mapView=remember(language) {
        Configuration.getInstance().userAgentValue=context.packageName
        MapView(context).apply {
            setTileSource(TileSourceFactory.MAPNIK)
            setMultiTouchControls(true)
            controller.setZoom(10.5)
            controller.setCenter(GeoPoint(40.2524,58.4393))
            overlays.add(Marker(this).apply {
                position=GeoPoint(40.2524,58.4393)
                setAnchor(Marker.ANCHOR_CENTER,Marker.ANCHOR_BOTTOM)
                title=tx(language,"The Darvaza Gas Crater")
                snippet="40.2524° N · 58.4393° E · "+tx(language,"Turkmenistan")
            })
        }
    }
    val ownedTileOverlays = remember(mapView) { mutableListOf<TilesOverlay>() }
    val detachedTileOverlays = remember(mapView) { mutableSetOf<TilesOverlay>() }
    DisposableEffect(mapView,activeLayer) {
        val layerOverlay = createNativeLayerOverlay(context,activeLayer)
        if(layerOverlay!=null) {
            ownedTileOverlays.add(layerOverlay)
            mapView.overlays.add(0,layerOverlay)
            mapView.invalidate()
        }
        onDispose {
            if(layerOverlay!=null) {
                mapView.overlays.remove(layerOverlay)
                if(detachedTileOverlays.add(layerOverlay)) layerOverlay.onDetach(mapView)
                ownedTileOverlays.remove(layerOverlay)
                mapView.invalidate()
            }
        }
    }
    val lifecycleOwner=LocalLifecycleOwner.current
    DisposableEffect(lifecycleOwner,mapView) {
        val observer=LifecycleEventObserver { _,event ->
            when(event) {
                Lifecycle.Event.ON_RESUME -> mapView.onResume()
                Lifecycle.Event.ON_PAUSE -> mapView.onPause()
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
            ownedTileOverlays.toList().forEach { overlay ->
                mapView.overlays.remove(overlay)
                if(detachedTileOverlays.add(overlay)) overlay.onDetach(mapView)
            }
            ownedTileOverlays.clear()
            mapView.onDetach()
        }
    }
    val ctx=LocalContext.current
    LazyColumn(modifier,contentPadding=PaddingValues(bottom=22.dp),verticalArrangement=Arrangement.spacedBy(13.dp)) {
        item {
            Column(Modifier.padding(start=18.dp,end=18.dp,top=22.dp),verticalArrangement=Arrangement.spacedBy(8.dp)) {
                Text(tx(language,"FIELD LOCATION / WGS84"),color=Gold,fontSize=9.sp,letterSpacing=1.4.sp,fontWeight=FontWeight.Bold)
                Text(tx(language,"Darvaza field map"),color=TextMain,fontSize=27.sp,fontWeight=FontWeight.Bold)
                Text(tx(language,"Choose a native map layer. The crater marker shows the project location; it is not a surveyed boundary or a live measurement."),color=Muted,fontSize=12.sp,lineHeight=18.sp)
            }
        }
        item {
            Row(Modifier.fillMaxWidth().padding(horizontal=14.dp),horizontalArrangement=Arrangement.spacedBy(6.dp)) {
                listOf("base","hillshade","water","geology").forEach { layer ->
                    FilterChip(
                        selected=activeLayer==layer,
                        onClick={activeLayer=layer},
                        label={Text(tx(language,when(layer){"base"->"BASE";"hillshade"->"HILLSHADE";"water"->"SURFACE WATER";else->"GEOLOGY"}),fontSize=8.sp)},
                        colors=FilterChipDefaults.filterChipColors(selectedContainerColor=SurfaceB,selectedLabelColor=Gold,labelColor=Muted),
                        border=FilterChipDefaults.filterChipBorder(enabled=true,selected=activeLayer==layer,borderColor=Line,selectedBorderColor=Gold)
                    )
                }
            }
        }
        item {
            Card(Modifier.fillMaxWidth().padding(horizontal=14.dp),shape=RoundedCornerShape(14.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
                Column {
                    AndroidView(factory={mapView},modifier=Modifier.fillMaxWidth().height(390.dp),update={it.invalidate()})
                    Text(tx(language,when(activeLayer){"base"->"OpenStreetMap base map · © OpenStreetMap contributors";"hillshade"->"Esri World Hillshade · terrain relief context";"water"->"JRC Global Surface Water v1.5 · historical occurrence, 1984–2024";else->"Macrostrat compiled geology · source-map scales vary"}),Modifier.padding(horizontal=13.dp,vertical=9.dp),color=Gold,fontSize=9.sp,lineHeight=14.sp)

                    Row(Modifier.fillMaxWidth().padding(13.dp),verticalAlignment=Alignment.CenterVertically) {
                        Icon(Icons.Default.LocationOn,null,tint=Gold)
                        Spacer(Modifier.width(8.dp))
                        Column(Modifier.weight(1f)) {
                            Text(tx(language,"The Darvaza Gas Crater").uppercase(),color=TextMain,fontSize=10.sp,fontWeight=FontWeight.Bold,letterSpacing=.7.sp)
                            Text(tx(language,"40.2524° N · 58.4393° E"),color=Muted,fontSize=10.sp)
                        }
                        Text(tx(language,when(activeLayer){"base"->"© OpenStreetMap contributors";"hillshade"->"© Esri";"water"->"© European Commission JRC / Google";else->"Macrostrat · CC BY 4.0"}),color=Muted,fontSize=8.sp,fontWeight=FontWeight.Medium)
                    }
                }
            }
        }
        item {
            Column(Modifier.padding(horizontal=16.dp),verticalArrangement=Arrangement.spacedBy(8.dp)) {
                Text(tx(language,"PUBLISHED RASTER PREVIEWS"),color=Gold,fontSize=9.sp,fontWeight=FontWeight.Bold,letterSpacing=1.2.sp)
                Text(tx(language,"These are published analysis images, not live map overlays. Open a preview for its method and scientific limitations."),color=Muted,fontSize=11.sp,lineHeight=16.sp)
            }
        }
        items(modules.filter { it.image!=null && it.id in setOf("desertification","water","change-detection","temperature") },key={ "map-preview-"+it.id }) { module ->
            Card(Modifier.fillMaxWidth().padding(horizontal=14.dp).clickable { onSelect(localizeModule(module,language)) },shape=RoundedCornerShape(12.dp),colors=CardDefaults.cardColors(containerColor=SurfaceA),border=BorderStroke(1.dp,Line)) {
                Column {
                    EvidenceImage(model=module.image,description=tx(language,module.imageCaption),language=language,modifier=Modifier.fillMaxWidth().height(175.dp).background(Color(0xFF0B100D)),contentScale=ContentScale.Fit)
                    Row(Modifier.fillMaxWidth().padding(12.dp),verticalAlignment=Alignment.CenterVertically) {
                        Column(Modifier.weight(1f),verticalArrangement=Arrangement.spacedBy(3.dp)) {
                            Text(tx(language,module.title),color=TextMain,fontSize=12.sp,fontWeight=FontWeight.SemiBold)
                            Text(tx(language,module.imageCaption),color=Gold,fontSize=9.sp)
                        }
                        Icon(Icons.Default.ArrowForward,null,tint=Gold)
                    }
                }
            }
        }
        item { DetailPanel("MAP DATA & LIMITS","The map offers an OpenStreetMap base plus Esri World Hillshade, JRC historical surface-water occurrence (1984–2024), and Macrostrat compiled geology tiles. Internet access is required; source scale and coverage vary. The marker identifies the project location only; it is not a surveyed crater boundary or a live environmental measurement.",language,Icons.Default.Info) }
        item {
            Button(onClick={ctx.startActivity(Intent(Intent.ACTION_VIEW,Uri.parse(SITE+"#country-explorer")))},modifier=Modifier.fillMaxWidth().padding(horizontal=16.dp),colors=ButtonDefaults.buttonColors(containerColor=Gold,contentColor=Ink)) {
                Text(tx(language,"OPEN FULL INTERACTIVE EXPLORER"),fontWeight=FontWeight.Bold,fontSize=11.sp);Spacer(Modifier.width(7.dp));Icon(Icons.Default.OpenInNew,null,modifier=Modifier.size(16.dp))
            }
        }
    }
}

private suspend fun fetchManifest():String? = withContext(Dispatchers.IO) {
    val urls=listOf("https://huggingface.co/datasets/drake31/darvaza-watch-data/resolve/main/manifest.json?download=true",RAW+"manifest.json")
    for(address in urls) {
        var connection:HttpURLConnection?=null
        try {
            connection=(URL(address).openConnection() as HttpURLConnection).apply {
                connectTimeout=9000;readTimeout=15000;requestMethod="GET"
                setRequestProperty("Accept","application/json");setRequestProperty("User-Agent","DarvazaWatch-Android/3.4.0")
            }
            if(connection.responseCode in 200..299) {
                val body=connection.inputStream.bufferedReader().use{it.readText()}
                if(body.isNotBlank() && JSONObject(body).has("observations")) return@withContext body
            }
        } catch(_:Exception) { } finally { connection?.disconnect() }
    }
    null
}

internal fun parseManifest(raw:String):WatchData = try {
    val root=JSONObject(raw)
    val observations=root.optJSONArray("observations")
    val sources=root.optJSONArray("sources")
    val stats=root.optJSONObject("statistics")
    val processed=stats?.optInt("processed_scenes",-1) ?: -1
    val rasterAssets=stats?.optInt("raster_assets",-1) ?: -1
    val names=buildList { if(sources!=null) for(i in 0 until sources.length()) { val source=sources.optJSONObject(i) ?: continue; add(source.optString("name",source.optString("id","Unknown source"))) } }
    val details=buildList {
        if(sources!=null) for(i in 0 until sources.length()) {
            val source=sources.optJSONObject(i) ?: continue
            val name=source.optString("name",source.optString("id","Unknown source"))
            val provider=source.optString("provider","Provider not specified")
            val status=source.optString("status","status not reported")
            val instrument=source.optString("instrument","")
            val product=source.optString("product_family","")
            val sensing=source.optString("sensing","")
            val scenes=source.optInt("scene_count",-1)
            val resolution=source.optInt("native_resolution_m",-1)
            val lastAcquisition=source.optString("last_successful_acquisition","")
            val auth=source.optString("auth_method","")
            add(buildString {
                append(name).append(" · ").append(provider).append(" · ").append(status)
                if(instrument.isNotBlank()) append(" · ").append(instrument)
                if(product.isNotBlank()) append(" · ").append(product)
                if(sensing.isNotBlank()) append(" · ").append(sensing.replace('_',' '))
                if(scenes>=0) append(" · ").append(scenes).append(" scenes")
                if(resolution>0) append(" · ").append(resolution).append(" m")
                if(lastAcquisition.isNotBlank()) append(" · Last acquisition: ").append(lastAcquisition)
                if(auth.isNotBlank()) append(" · Access: ").append(auth)
            })
        }
    }
    val sourceNameById=buildMap {
        if(sources!=null) for(i in 0 until sources.length()) {
            val source=sources.optJSONObject(i) ?: continue
            val id=source.optString("id","")
            val name=source.optString("name",id)
            if(id.isNotBlank() && name.isNotBlank()) put(id,name)
        }
    }
    var processedCount=processed.coerceAtLeast(0)
    var rasterCount=rasterAssets.coerceAtLeast(0)
    val parsedObservations=buildList {
        if(observations!=null) for(i in 0 until observations.length()) {
            val item=observations.optJSONObject(i) ?: continue
            if(processed<0 && item.optString("processed_at").isNotBlank() && item.optString("processed_at")!="null") processedCount++
            val itemAssets=item.optJSONArray("assets")
            val roles=buildList {
                if(itemAssets!=null) for(j in 0 until itemAssets.length()) {
                    val role=itemAssets.optJSONObject(j)?.optString("role","")?.trim()?.lowercase().orEmpty()
                    if(role.isNotBlank() && role !in this) add(role)
                    if(rasterAssets<0 && role in setOf("cog","preview","raster","analysis")) rasterCount++
                }
            }
            val flags=item.optJSONArray("quality_flags")
            val discoveryOnly=if(flags==null) false else (0 until flags.length()).any { index ->
                flags.optJSONObject(index)?.optString("code","")=="DISCOVERY_ONLY"
            }
            val hasRaster=roles.any { it in setOf("cog","preview","raster","analysis") }
            val sourceId=item.optString("source_id","")
            val sceneId=item.optString("scene_id",item.optString("id","Unknown scene"))
            val acquiredAt=item.optString("acquired_at","")
            add(ObservationSummary(
                id=item.optString("id",sceneId).ifBlank { "observation-$i" },
                sourceName=sourceNameById[sourceId] ?: sourceId.ifBlank { "Unknown source" },
                sceneId=sceneId,
                acquiredDate=acquiredAt.take(10).ifBlank { "Unknown date" },
                resolutionM=item.optInt("resolution_m",-1),
                status=when {
                    hasRaster -> "RASTER ASSET AVAILABLE"
                    discoveryOnly -> "DISCOVERY ONLY"
                    else -> "CATALOGUE RECORD"
                },
                assetRoles=roles
            ))
        }
    }
    val recentObservations=parsedObservations.sortedByDescending { it.acquiredDate }.take(5)
    val generatedAt=root.optString("generated_at","Unknown")
    val sample=root.optBoolean("is_sample",false)
    val ageDays=runCatching { Duration.between(Instant.parse(generatedAt),Instant.now()).toDays().coerceAtLeast(0) }.getOrNull()
    val stale=ageDays==null || ageDays>7
    val note=when {
        sample -> "This manifest is marked as sample data. Do not interpret its values as current observations."
        stale -> "This catalogue snapshot is older than 7 days; metrics are not live."
        observations==null -> "The published file did not contain an observation catalogue."
        else -> "Published project manifest loaded successfully."
    }
    WatchData(
        observations=parsedObservations.size,processed=processedCount,assets=rasterCount,
        sources=sources?.length() ?: 0,generatedAt=generatedAt,sourceNames=names,sourceDetails=details,
        note=note,isStale=stale,isSample=sample,recentObservations=recentObservations
    )
} catch(_:Exception) { WatchData(note="The downloaded catalogue could not be parsed. The previous cached snapshot is preserved.",isStale=true) }
