package com.ecommerce.backend.config;

import com.ecommerce.backend.model.Brand;
import com.ecommerce.backend.model.Category;
import com.ecommerce.backend.model.Inventory;
import com.ecommerce.backend.model.Product;
import com.ecommerce.backend.model.ProductVariant;
import com.ecommerce.backend.model.RatingSummary;
import com.ecommerce.backend.repository.BrandRepository;
import com.ecommerce.backend.repository.CategoryRepository;
import com.ecommerce.backend.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    public DataSeeder(CategoryRepository categoryRepository,
                      BrandRepository brandRepository,
                      ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
        this.productRepository = productRepository;
    }

    @Override
    public void run(String... args) {
        if (!seedEnabled) {
            log.info("DataSeeder is disabled via app.seed.enabled=false");
            return;
        }

        try {
            log.info("Bắt đầu kiểm tra và seed dữ liệu Catalog nền tảng...");
            seedCategoriesAndBrandsAndProducts();
            log.info("Hoàn tất quy trình seed dữ liệu Catalog thành công!");
        } catch (Exception ex) {
            log.warn("Không thể kết nối MongoDB để seed dữ liệu khởi động (MongoDB có thể chưa khởi chạy): {}", ex.getMessage());
        }
    }

    public void seedCategoriesAndBrandsAndProducts() {
        // 1. Seed Categories
        Map<String, Category> categories = seedCategories();

        // 2. Seed Brands
        Map<String, Brand> brands = seedBrands();

        // 3. Seed Laptop Products
        seedLaptopProducts(categories, brands);

        // 4. Seed PC, Monitor, Components & Accessories
        seedTechProducts(categories, brands);

        // 5. Migrate existing dummy cdn.example.com images to local assets
        migrateExistingDummyImages();
    }

    private Map<String, Category> seedCategories() {
        Map<String, Category> map = new HashMap<>();

        // Root Laptop
        Category laptop = getOrCreateCategory("Laptop", "laptop", "Danh mục Máy tính xách tay Laptop công nghệ cao", null, 1);
        map.put("laptop", laptop);

        // Subcategories of Laptop
        Category laptopGaming = getOrCreateCategory("Laptop Gaming", "laptop-gaming", "Laptop chơi game hiệu năng cao, card đồ họa rời", laptop.getId(), 1);
        map.put("laptop-gaming", laptopGaming);

        Category laptopOffice = getOrCreateCategory("Laptop Văn Phòng", "laptop-van-phong", "Laptop văn phòng mỏng nhẹ, pin trâu, sang trọng", laptop.getId(), 2);
        map.put("laptop-van-phong", laptopOffice);

        // Other Root Categories
        map.put("pc", getOrCreateCategory("PC & Máy Tính Bàn", "pc", "PC Gaming, Workstation và máy tính để bàn hiệu năng cao", null, 2));
        map.put("monitor", getOrCreateCategory("Màn Hình", "monitor", "Màn hình đồ họa 4K, Gaming tần số quét cao", null, 3));
        map.put("components", getOrCreateCategory("Linh Kiện Máy Tính", "components", "Card đồ họa VGA, SSD NVMe, RAM DDR5 chính hãng", null, 4));
        map.put("accessories", getOrCreateCategory("Phụ Kiện", "accessories", "Bàn phím cơ, chuột không dây và phụ kiện công nghệ", null, 5));

        return map;
    }

    private Category getOrCreateCategory(String name, String slug, String description, String parentId, int sortOrder) {
        return categoryRepository.findBySlug(slug).orElseGet(() -> {
            Category cat = new Category(name, slug, description, parentId, sortOrder, true);
            cat.setCreatedAt(Instant.now());
            cat.setUpdatedAt(Instant.now());
            return categoryRepository.save(cat);
        });
    }

    private Map<String, Brand> seedBrands() {
        Map<String, Brand> map = new HashMap<>();
        map.put("Dell", getOrCreateBrand("Dell", "dell", "Thương hiệu máy tính cao cấp từ Mỹ", "", "https://www.dell.com"));
        map.put("Apple", getOrCreateBrand("Apple", "apple", "Tập đoàn công nghệ Apple danh tiếng", "", "https://www.apple.com"));
        map.put("Asus", getOrCreateBrand("Asus", "asus", "Thương hiệu laptop, PC và linh kiện hàng đầu", "", "https://www.asus.com"));
        map.put("Lenovo", getOrCreateBrand("Lenovo", "lenovo", "Dòng máy tính ThinkPad và Legion bền bỉ", "", "https://www.lenovo.com"));
        map.put("HP", getOrCreateBrand("HP", "hp", "Thương hiệu máy tính HP cá nhân và doanh nghiệp", "", "https://www.hp.com"));
        map.put("Acer", getOrCreateBrand("Acer", "acer", "Dòng laptop Predator và Nitro tối ưu hiệu năng", "", "https://www.acer.com"));
        map.put("MSI", getOrCreateBrand("MSI", "msi", "Chuyên gia phần cứng gaming và đồ họa chuyên nghiệp", "", "https://www.msi.com"));
        map.put("LG", getOrCreateBrand("LG", "lg", "Màn hình UltraGear và UltraFine sắc nét", "", "https://www.lg.com"));
        map.put("Samsung", getOrCreateBrand("Samsung", "samsung", "SSD NVMe tốc độ cao và màn hình Odyssey", "", "https://www.samsung.com"));
        map.put("Logitech", getOrCreateBrand("Logitech", "logitech", "Thiết bị ngoại vi, bàn phím cơ và chuột không dây", "", "https://www.logitech.com"));
        map.put("Corsair", getOrCreateBrand("Corsair", "corsair", "RAM DDR5, nguồn và tản nhiệt hiệu năng cao", "", "https://www.corsair.com"));
        return map;
    }

    private Brand getOrCreateBrand(String name, String slug, String description, String logoUrl, String website) {
        return brandRepository.findBySlug(slug).orElseGet(() -> {
            Brand b = new Brand(name, slug, description, logoUrl, website, true);
            b.setCreatedAt(Instant.now());
            b.setUpdatedAt(Instant.now());
            return brandRepository.save(b);
        });
    }

    private void seedLaptopProducts(Map<String, Category> categories, Map<String, Brand> brands) {
        Category laptopRoot = categories.get("laptop");
        Category laptopGaming = categories.get("laptop-gaming");
        Category laptopOffice = categories.get("laptop-van-phong");

        List<Product> products = new ArrayList<>();

        // 1. Dell XPS 16 9640
        products.add(createLaptop(
                "DELL-XPS-9640-01",
                "Laptop Dell XPS 16 9640 OLED Intel Core Ultra 7",
                "laptop-dell-xps-16-9640-oled-intel-ultra-7",
                laptopOffice, brands.get("Dell"),
                new BigDecimal("69990000"), new BigDecimal("62990000"),
                30,
                "Laptop cao cấp màn hình 16.3 inch 3.2K OLED 120Hz, Intel Core Ultra 7 155H, RTX 4060",
                "Dell XPS 16 9640 đem đến chuẩn mực mới cho dòng laptop sáng tạo cao cấp với kính vô cực và bàn phím cảm ứng ẩn.",
                List.of("dell", "xps", "oled", "ultra7", "rtx4060"),
                buildSpecs("Intel Core Ultra 7 155H", 16, 4.8, "NVIDIA GeForce RTX 4060", 8, 32, "LPDDR5X", 1024, "SSD NVMe Gen4", 16.3, "3.2K (3200 x 2000) OLED", 120, 99.5, 2.13, List.of("CREATIVE_DESIGN", "DATA_AI", "OFFICE"))
        ));

        // 2. Dell XPS 13 9340
        products.add(createLaptop(
                "DELL-XPS-9340-02",
                "Laptop Dell XPS 13 9340 Intel Core Ultra 7",
                "laptop-dell-xps-13-9340-intel-ultra-7",
                laptopOffice, brands.get("Dell"),
                new BigDecimal("46990000"), new BigDecimal("42990000"),
                25,
                "Laptop siêu mỏng nhẹ 1.19kg, Intel Core Ultra 7 155H, màn hình 13.4 inch FHD+ 120Hz",
                "Dell XPS 13 9340 với thiết kế nhôm nguyên khối siêu mỏng, thời lượng pin cả ngày dài phù hợp doanh nhân.",
                List.of("dell", "xps13", "mongnhe", "ultra7"),
                buildSpecs("Intel Core Ultra 7 155H", 16, 4.8, "Intel Arc Graphics", 0, 16, "LPDDR5X", 512, "SSD NVMe Gen4", 13.4, "FHD+ (1920 x 1200)", 120, 55.0, 1.19, List.of("OFFICE", "THIN_LIGHT", "STUDENT"))
        ));

        // 3. Dell Inspiron 14 5440
        products.add(createLaptop(
                "DELL-INSP-5440-03",
                "Laptop Dell Inspiron 14 5440 Intel Core i5-1335U",
                "laptop-dell-inspiron-14-5440-i5-1335u",
                laptopOffice, brands.get("Dell"),
                new BigDecimal("20990000"), new BigDecimal("18990000"),
                45,
                "Laptop học tập làm việc bền bỉ, Intel Core i5-1335U, RAM 16GB, 512GB SSD",
                "Dell Inspiron 14 5440 vỏ nhôm thanh lịch, cấu hình ổn định cho dân văn phòng và sinh viên.",
                List.of("dell", "inspiron", "vanphong", "sinhvien"),
                buildSpecs("Intel Core i5-1335U", 10, 4.6, "Intel Iris Xe Graphics", 0, 16, "DDR5", 512, "SSD NVMe", 14.0, "FHD+ (1920 x 1200)", 60, 54.0, 1.54, List.of("OFFICE", "STUDENT"))
        ));

        // 4. Dell Alienware m16 R2
        products.add(createLaptop(
                "DELL-ALW-M16R2-04",
                "Laptop Gaming Dell Alienware m16 R2 RTX 4070",
                "laptop-gaming-dell-alienware-m16-r2-rtx-4070",
                laptopGaming, brands.get("Dell"),
                new BigDecimal("62990000"), new BigDecimal("56990000"),
                18,
                "Quái vật gaming Alienware m16 R2, Intel Core Ultra 7 155H, RTX 4070 8GB, màn hình 240Hz",
                "Alienware m16 R2 tản nhiệt buồng hơi Cryo-Tech đột phá, thiết kế đậm chất phi thuyền không gian.",
                List.of("dell", "alienware", "gaming", "rtx4070", "240hz"),
                buildSpecs("Intel Core Ultra 7 155H", 16, 4.8, "NVIDIA GeForce RTX 4070", 8, 32, "DDR5", 1024, "SSD NVMe Gen4", 16.0, "QHD+ (2560 x 1600)", 240, 90.0, 2.61, List.of("GAMING", "CREATIVE_DESIGN"))
        ));

        // 5. Apple MacBook Pro 14 M3 Pro
        products.add(createLaptop(
                "APL-MBP-14-M3P-05",
                "Apple MacBook Pro 14 inch M3 Pro 18GB 512GB",
                "apple-macbook-pro-14-inch-m3-pro-18gb-512gb",
                laptopOffice, brands.get("Apple"),
                new BigDecimal("53990000"), new BigDecimal("49990000"),
                35,
                "MacBook Pro 14 chip Apple M3 Pro 11-core CPU, 14-core GPU, màn hình Liquid Retina XDR",
                "Hiệu năng đột phá với kiến trúc Apple Silicon 3nm, pin lên tới 18 tiếng liên tục.",
                List.of("apple", "macbook", "m3pro", "retinaxdr"),
                buildSpecs("Apple M3 Pro (11-core)", 11, 4.05, "Apple M3 Pro (14-core GPU)", 0, 18, "Unified Memory", 512, "Apple SSD", 14.2, "Liquid Retina XDR (3024 x 1964)", 120, 70.0, 1.61, List.of("CREATIVE_DESIGN", "OFFICE", "THIN_LIGHT"))
        ));

        // 6. Apple MacBook Pro 16 M3 Max
        products.add(createLaptop(
                "APL-MBP-16-M3M-06",
                "Apple MacBook Pro 16 inch M3 Max 48GB 1TB",
                "apple-macbook-pro-16-inch-m3-max-48gb-1tb",
                laptopOffice, brands.get("Apple"),
                new BigDecimal("95990000"), new BigDecimal("89990000"),
                12,
                "Trạm làm việc di động tối thượng Apple M3 Max 16-core CPU, 40-core GPU, 48GB RAM",
                "Sức mạnh vô song cho các nhà khoa học dữ liệu, lập trình viên AI và biên tập video 8K.",
                List.of("apple", "macbook", "m3max", "data-ai"),
                buildSpecs("Apple M3 Max (16-core)", 16, 4.05, "Apple M3 Max (40-core GPU)", 0, 48, "Unified Memory", 1024, "Apple SSD", 16.2, "Liquid Retina XDR (3456 x 2234)", 120, 100.0, 2.16, List.of("DATA_AI", "CREATIVE_DESIGN"))
        ));

        // 7. Apple MacBook Air 13 M3
        products.add(createLaptop(
                "APL-MBA-13-M3-07",
                "Apple MacBook Air 13 inch M3 16GB 512GB",
                "apple-macbook-air-13-inch-m3-16gb-512gb",
                laptopOffice, brands.get("Apple"),
                new BigDecimal("35990000"), new BigDecimal("32990000"),
                50,
                "MacBook Air 13 mỏng 11.3mm, chip Apple M3, pin 18 giờ, không quạt hoàn toàn êm ái",
                "Chiếc máy tính xách tay phổ biến nhất thế giới nay mạnh mẽ hơn với chip M3.",
                List.of("apple", "macbookair", "m3", "mongnhe"),
                buildSpecs("Apple M3 (8-core)", 8, 4.05, "Apple M3 (10-core GPU)", 0, 16, "Unified Memory", 512, "Apple SSD", 13.6, "Liquid Retina (2560 x 1664)", 60, 52.6, 1.24, List.of("THIN_LIGHT", "STUDENT", "OFFICE"))
        ));

        // 8. Apple MacBook Air 15 M3
        products.add(createLaptop(
                "APL-MBA-15-M3-08",
                "Apple MacBook Air 15 inch M3 16GB 512GB",
                "apple-macbook-air-15-inch-m3-16gb-512gb",
                laptopOffice, brands.get("Apple"),
                new BigDecimal("40990000"), new BigDecimal("37990000"),
                40,
                "Màn hình lớn 15.3 inch trong thân máy siêu mỏng nhẹ, chip Apple M3 mạnh mẽ",
                "Không gian hiển thị rộng rãi cùng hệ thống 6 loa âm thanh không gian sống động.",
                List.of("apple", "macbookair15", "m3"),
                buildSpecs("Apple M3 (8-core)", 8, 4.05, "Apple M3 (10-core GPU)", 0, 16, "Unified Memory", 512, "Apple SSD", 15.3, "Liquid Retina (2880 x 1864)", 60, 66.5, 1.51, List.of("THIN_LIGHT", "OFFICE"))
        ));

        // 9. Asus ROG Zephyrus G16
        products.add(createLaptop(
                "ASUS-ROG-G16-09",
                "Laptop Gaming Asus ROG Zephyrus G16 OLED RTX 4080",
                "laptop-gaming-asus-rog-zephyrus-g16-oled-rtx-4080",
                laptopGaming, brands.get("Asus"),
                new BigDecimal("74990000"), new BigDecimal("69990000"),
                15,
                "Tuyệt tác laptop gaming mỏng nhẹ, màn hình 2.5K OLED 240Hz, RTX 4080 12GB",
                "Khung nhôm CNC chuẩn hàng không vũ trụ cùng dải đèn Slash Lighting độc bản.",
                List.of("asus", "rog", "zephyrus", "g16", "oled240hz"),
                buildSpecs("Intel Core Ultra 9 185H", 16, 5.1, "NVIDIA GeForce RTX 4080", 12, 32, "LPDDR5X", 1024, "SSD NVMe Gen4", 16.0, "2.5K (2560 x 1600) OLED", 240, 90.0, 1.85, List.of("GAMING", "CREATIVE_DESIGN", "THIN_LIGHT"))
        ));

        // 10. Asus ROG Strix SCAR 16
        products.add(createLaptop(
                "ASUS-SCAR-16-10",
                "Laptop Gaming Asus ROG Strix SCAR 16 RTX 4090",
                "laptop-gaming-asus-rog-strix-scar-16-rtx-4090",
                laptopGaming, brands.get("Asus"),
                new BigDecimal("91990000"), new BigDecimal("84990000"),
                10,
                "Đỉnh cao sức mạnh esport, Intel Core i9-14900HX, RTX 4090 16GB, Mini LED 240Hz",
                "Hệ thống tản nhiệt 3 quạt kim loại lỏng Conductonaut Extreme tối đa hóa hiệu năng.",
                List.of("asus", "rog", "strix", "scar16", "rtx4090"),
                buildSpecs("Intel Core i9-14900HX", 24, 5.8, "NVIDIA GeForce RTX 4090", 16, 32, "DDR5", 2048, "SSD NVMe Gen4", 16.0, "QHD+ Mini LED (2560 x 1600)", 240, 90.0, 2.65, List.of("GAMING", "DATA_AI"))
        ));

        // 11. Asus Zenbook 14 OLED UX3405
        products.add(createLaptop(
                "ASUS-ZEN-14-11",
                "Laptop Asus Zenbook 14 OLED UX3405 Intel Core Ultra 7",
                "laptop-asus-zenbook-14-oled-ux3405-ultra-7",
                laptopOffice, brands.get("Asus"),
                new BigDecimal("34990000"), new BigDecimal("31990000"),
                30,
                "Laptop mỏng nhẹ 1.2kg, màn hình 3K OLED 120Hz sắc nét, pin 75Wh siêu trâu",
                "Zenbook 14 OLED tích hợp vi xử lý AI NPU thế hệ mới hỗ trợ tác vụ AI offline mượt mà.",
                List.of("asus", "zenbook", "oled3k", "ultra7"),
                buildSpecs("Intel Core Ultra 7 155H", 16, 4.8, "Intel Arc Graphics", 0, 32, "LPDDR5X", 1024, "SSD NVMe Gen4", 14.0, "3K (2880 x 1800) OLED", 120, 75.0, 1.20, List.of("THIN_LIGHT", "OFFICE", "STUDENT"))
        ));

        // 12. Asus TUF Gaming A15
        products.add(createLaptop(
                "ASUS-TUF-A15-12",
                "Laptop Gaming Asus TUF Gaming A15 AMD Ryzen 7 RTX 4060",
                "laptop-gaming-asus-tuf-gaming-a15-r7-rtx-4060",
                laptopGaming, brands.get("Asus"),
                new BigDecimal("27990000"), new BigDecimal("25490000"),
                35,
                "Laptop gaming quốc dân, AMD Ryzen 7 7735HS, RTX 4060 8GB 140W, độ bền quân đội",
                "Khả năng nâng cấp ram và ổ cứng linh hoạt, bàn phím RGB 1 vùng chống bám vân tay.",
                List.of("asus", "tuf", "gaming", "rtx4060", "ryzen7"),
                buildSpecs("AMD Ryzen 7 7735HS", 8, 4.75, "NVIDIA GeForce RTX 4060", 8, 16, "DDR5", 512, "SSD NVMe", 15.6, "FHD (1920 x 1080) IPS", 144, 90.0, 2.20, List.of("GAMING", "STUDENT"))
        ));

        // 13. Lenovo ThinkPad X1 Carbon Gen 12
        products.add(createLaptop(
                "LNV-TP-X1C12-13",
                "Laptop Lenovo ThinkPad X1 Carbon Gen 12 Intel Core Ultra 7",
                "laptop-lenovo-thinkpad-x1-carbon-gen-12-ultra-7",
                laptopOffice, brands.get("Lenovo"),
                new BigDecimal("64990000"), new BigDecimal("58990000"),
                20,
                "Biểu tượng laptop doanh nhân bền bỉ, sợi carbon siêu nhẹ 1.09kg, màn 2.8K OLED",
                "Bàn phím ThinkPad trứ danh với nút TrackPoint đỏ và cơ chế bảo mật vân tay kết hợp camera IR.",
                List.of("lenovo", "thinkpad", "x1carbon", "doanhnhan"),
                buildSpecs("Intel Core Ultra 7 155H", 16, 4.8, "Intel Arc Graphics", 0, 32, "LPDDR5X", 1024, "SSD NVMe Gen4", 14.0, "2.8K (2880 x 1800) OLED", 120, 57.0, 1.09, List.of("OFFICE", "THIN_LIGHT"))
        ));

        // 14. Lenovo Legion 7i Gen 9
        products.add(createLaptop(
                "LNV-LEGION-7I-14",
                "Laptop Gaming Lenovo Legion 7i Gen 9 RTX 4070",
                "laptop-gaming-lenovo-legion-7i-gen-9-rtx-4070",
                laptopGaming, brands.get("Lenovo"),
                new BigDecimal("57990000"), new BigDecimal("52990000"),
                18,
                "Laptop gaming nhôm nguyên khối Glacier White, Intel i9-14900HX, RTX 4070 8GB",
                "Màn hình 3.2K 165Hz chuẩn màu 100% DCI-P3 phục vụ cả chơi game đỉnh cao và dựng phim.",
                List.of("lenovo", "legion", "legion7i", "rtx4070", "gaming"),
                buildSpecs("Intel Core i9-14900HX", 24, 5.8, "NVIDIA GeForce RTX 4070", 8, 32, "DDR5", 1024, "SSD NVMe Gen4", 16.0, "3.2K (3200 x 2000) IPS", 165, 99.9, 2.24, List.of("GAMING", "CREATIVE_DESIGN"))
        ));

        // 15. Lenovo LOQ 15IAX9
        products.add(createLaptop(
                "LNV-LOQ-15-15",
                "Laptop Gaming Lenovo LOQ 15IAX9 RTX 3050",
                "laptop-gaming-lenovo-loq-15iax9-rtx-3050",
                laptopGaming, brands.get("Lenovo"),
                new BigDecimal("19990000"), new BigDecimal("17990000"),
                40,
                "Laptop gaming giá tốt cho sinh viên, Intel Core i5-12450HX, RTX 3050 6GB 144Hz",
                "Thiết kế tản nhiệt buồng kín Hyperchamber thổi gió ra sau, không phả vào tay game thủ.",
                List.of("lenovo", "loq", "gaminggiare", "sinhvien"),
                buildSpecs("Intel Core i5-12450HX", 8, 4.4, "NVIDIA GeForce RTX 3050", 6, 16, "DDR5", 512, "SSD NVMe", 15.6, "FHD (1920 x 1080) IPS", 144, 60.0, 2.38, List.of("GAMING", "STUDENT"))
        ));

        // 16. Lenovo IdeaPad Slim 3 14
        products.add(createLaptop(
                "LNV-IP3-14-16",
                "Laptop Lenovo IdeaPad Slim 3 14 AMD Ryzen 5",
                "laptop-lenovo-ideapad-slim-3-14-ryzen-5",
                laptopOffice, brands.get("Lenovo"),
                new BigDecimal("14990000"), new BigDecimal("13490000"),
                50,
                "Laptop sinh viên mỏng nhẹ giá hạt dẻ, AMD Ryzen 5 7530U, RAM 16GB, SSD 512GB",
                "Độ bền đạt chuẩn quân sự MIL-STD-810H cùng cảm biến vân tay 1 chạm tiện lợi.",
                List.of("lenovo", "ideapad", "sinhvien", "giare"),
                buildSpecs("AMD Ryzen 5 7530U", 6, 4.5, "AMD Radeon Graphics", 0, 16, "DDR4", 512, "SSD NVMe", 14.0, "FHD (1920 x 1080) IPS", 60, 47.0, 1.37, List.of("STUDENT", "OFFICE"))
        ));

        // 17. HP Omen Transcend 14
        products.add(createLaptop(
                "HP-OMEN-14-17",
                "Laptop Gaming HP Omen Transcend 14 OLED RTX 4060",
                "laptop-gaming-hp-omen-transcend-14-oled-rtx-4060",
                laptopGaming, brands.get("HP"),
                new BigDecimal("49990000"), new BigDecimal("44990000"),
                22,
                "Laptop gaming 14 inch mỏng nhẹ nhất của HP, Intel Core Ultra 7 155H, màn 2.8K OLED",
                "Bàn phím RGB pudding không viền độc đáo kết hợp tản nhiệt buồng hơi Intel Hyperbaric.",
                List.of("hp", "omen", "gaming14", "oled", "ultra7"),
                buildSpecs("Intel Core Ultra 7 155H", 16, 4.8, "NVIDIA GeForce RTX 4060", 8, 16, "LPDDR5X", 1024, "SSD NVMe Gen4", 14.0, "2.8K (2880 x 1800) OLED", 120, 71.0, 1.63, List.of("GAMING", "THIN_LIGHT", "CREATIVE_DESIGN"))
        ));

        // 18. HP Pavilion 14
        products.add(createLaptop(
                "HP-PAV-14-18",
                "Laptop HP Pavilion 14 Intel Core i5-1335U",
                "laptop-hp-pavilion-14-i5-1335u",
                laptopOffice, brands.get("HP"),
                new BigDecimal("18490000"), new BigDecimal("16990000"),
                45,
                "Laptop văn phòng thanh lịch, Intel Core i5-1335U, RAM 16GB, âm thanh B&O cao cấp",
                "Vỏ nhôm màu bạc sang trọng, sạc nhanh 50% trong 30 phút phục vụ làm việc linh hoạt.",
                List.of("hp", "pavilion", "vanphong", "b&o"),
                buildSpecs("Intel Core i5-1335U", 10, 4.6, "Intel Iris Xe Graphics", 0, 16, "DDR4", 512, "SSD NVMe", 14.0, "FHD (1920 x 1080) IPS", 60, 43.0, 1.41, List.of("STUDENT", "OFFICE"))
        ));

        // 19. Acer Predator Helios 16
        products.add(createLaptop(
                "ACER-PRED-16-19",
                "Laptop Gaming Acer Predator Helios 16 RTX 4070",
                "laptop-gaming-acer-predator-helios-16-rtx-4070",
                laptopGaming, brands.get("Acer"),
                new BigDecimal("51990000"), new BigDecimal("46990000"),
                16,
                "Chiến binh gaming Predator Helios 16, Intel Core i7-14700HX, RTX 4070 140W, màn 240Hz",
                "Quạt kim loại 3D AeroBlade thế hệ thứ 5 cùng khe tản nhiệt phía sau có nắp che thay thế được.",
                List.of("acer", "predator", "helios", "rtx4070", "gaming"),
                buildSpecs("Intel Core i7-14700HX", 20, 5.5, "NVIDIA GeForce RTX 4070", 8, 16, "DDR5", 1024, "SSD NVMe Gen4", 16.0, "WQXGA (2560 x 1600) IPS", 240, 90.0, 2.60, List.of("GAMING", "DATA_AI"))
        ));

        // 20. MSI Stealth 16 AI Studio
        products.add(createLaptop(
                "MSI-STEALTH-16-20",
                "Laptop MSI Stealth 16 AI Studio OLED RTX 4070",
                "laptop-msi-stealth-16-ai-studio-oled-rtx-4070",
                laptopGaming, brands.get("MSI"),
                new BigDecimal("70990000"), new BigDecimal("64990000"),
                14,
                "Laptop studio đồ họa và gaming siêu mỏng hợp kim Magie-Nhôm, Intel Core Ultra 9 185H",
                "Chuẩn NVIDIA Studio dành riêng cho nhà sáng tạo nội dung, hệ thống 6 loa vòm Dynaudio.",
                List.of("msi", "stealth", "studio", "oled240hz", "ultra9"),
                buildSpecs("Intel Core Ultra 9 185H", 16, 5.1, "NVIDIA GeForce RTX 4070", 8, 32, "DDR5", 1024, "SSD NVMe Gen4", 16.0, "QHD+ (2560 x 1600) OLED", 240, 99.9, 1.99, List.of("CREATIVE_DESIGN", "GAMING", "DATA_AI"))
        ));

        // Insert only if not existing
        int insertedCount = 0;
        for (Product p : products) {
            if (!productRepository.existsBySku(p.getSku())) {
                productRepository.save(p);
                insertedCount++;
            }
        }
        log.info("Đã kiểm tra 20 sản phẩm laptop mẫu: chèn mới {} sản phẩm.", insertedCount);
    }

    private Product createLaptop(String sku, String name, String slug,
                                 Category category, Brand brand,
                                 BigDecimal listPrice, BigDecimal salePrice,
                                 int stockQty, String shortDesc, String fullDesc,
                                 List<String> tags, Map<String, Object> specs) {
        Product p = new Product();
        p.setSku(sku);
        p.setName(name);
        p.setSlug(slug);
        p.setCategoryId(category.getId());
        p.setCategorySlug(category.getSlug().toLowerCase());
        p.setBrandId(brand.getId());
        p.setBrandName(brand.getName());
        p.setListPrice(listPrice);
        p.setSalePrice(salePrice);
        p.setCurrency("VND");
        p.setInventory(new Inventory(stockQty, 0));
        p.setStatus("ACTIVE");
        String imgPath = resolveLaptopImage(category.getSlug(), brand.getName());
        p.setThumbnailUrl(imgPath);
        p.setImages(List.of(imgPath));
        p.setShortDescription(shortDesc);
        p.setDescription(fullDesc);
        p.setTags(tags);
        p.setAttributes(specs);
        p.setVariants(buildDefaultLaptopVariants(sku, brand.getName(), listPrice, salePrice, stockQty, specs));
        p.setSoldCount(12 + Math.abs(sku.hashCode() % 180));
        p.setRatingSummary(new RatingSummary(4.8, 12));
        p.setIsSynthetic(true);
        p.setDataOrigin("SYNTHETIC");
        p.setCreatedAt(Instant.now());
        p.setUpdatedAt(Instant.now());
        p.recalculateInStock();
        return p;
    }

    private String resolveLaptopImage(String categorySlug, String brandName) {
        if ("Apple".equalsIgnoreCase(brandName)) {
            return "/images/products/laptop-macbook.jpg";
        }
        if ("laptop-gaming".equalsIgnoreCase(categorySlug)) {
            return "/images/products/laptop-gaming.jpg";
        }
        return "/images/products/laptop-ultrabook.jpg";
    }

    private List<ProductVariant> buildDefaultLaptopVariants(String baseSku, String brandName,
                                                              BigDecimal listPrice, BigDecimal salePrice,
                                                              int stockQty, Map<String, Object> specs) {
        int baseRam = 16;
        int baseStorage = 512;
        if (specs != null) {
            Object ramObj = specs.get("ram");
            if (ramObj instanceof Map<?, ?> ramMap && ramMap.get("capacityGb") instanceof Number n) {
                baseRam = n.intValue();
            }
            Object stObj = specs.get("storage");
            if (stObj instanceof Map<?, ?> stMap && stMap.get("capacityGb") instanceof Number n) {
                baseStorage = n.intValue();
            }
        }
        String baseColor = "Apple".equalsIgnoreCase(brandName) ? "Xám Không Gian" : "Đen Carbon";
        String baseHex = "Apple".equalsIgnoreCase(brandName) ? "#475569" : "#1E293B";
        BigDecimal upgradeDelta = new BigDecimal("4000000");

        return List.of(
                new ProductVariant(baseSku + "-STD", baseRam + "GB / " + baseStorage + "GB · " + baseColor,
                        baseColor, baseHex, baseRam, baseStorage, listPrice, salePrice, stockQty),
                new ProductVariant(baseSku + "-PRO", (baseRam * 2) + "GB / " + Math.max(1024, baseStorage * 2) + "GB · Bạc Titan",
                        "Bạc Titan", "#94A3B8", baseRam * 2, Math.max(1024, baseStorage * 2),
                        listPrice.add(upgradeDelta), salePrice.add(upgradeDelta), Math.max(3, stockQty / 2))
        );
    }

    private void seedTechProducts(Map<String, Category> categories, Map<String, Brand> brands) {
        List<Product> items = new ArrayList<>();

        Category pcCat = categories.get("pc");
        Category monCat = categories.get("monitor");
        Category compCat = categories.get("components");
        Category accCat = categories.get("accessories");

        items.add(createTechProduct("PC-ASUS-ROG-01", "PC Gaming Asus ROG Strix RTX 4070 Super i7-14700K",
                "pc-gaming-asus-rog-strix-rtx-4070-super", pcCat, brands.get("Asus"),
                new BigDecimal("48990000"), new BigDecimal("44990000"), 14, "/images/products/pc-gaming.jpg",
                "PC Gaming hiệu năng đỉnh cao Intel Core i7-14700K, RTX 4070 Super 12GB, RAM 32GB DDR5",
                "Cấu hình PC lắp sẵn chuẩn mực cho game thủ 2K/4K và nhà sáng tạo nội dung chuyên nghiệp.",
                List.of("pc", "gaming", "rtx4070", "i7"),
                Map.of("cpu", Map.of("model", "Intel Core i7-14700K", "cores", 20),
                        "gpu", Map.of("model", "NVIDIA GeForce RTX 4070 Super", "vramGb", 12),
                        "ram", Map.of("capacityGb", 32, "ramType", "DDR5"),
                        "storage", Map.of("capacityGb", 1024, "storageType", "SSD NVMe Gen4"),
                        "useCases", List.of("GAMING", "CREATIVE_DESIGN", "DATA_AI"))));

        items.add(createTechProduct("PC-MSI-AERO-02", "PC Workstation MSI Infinite AI RTX 4080 Super",
                "pc-workstation-msi-infinite-ai-rtx-4080", pcCat, brands.get("MSI"),
                new BigDecimal("68990000"), new BigDecimal("63990000"), 8, "/images/products/pc-gaming.jpg",
                "Máy trạm AI & Render chuyên sâu Core Ultra 9, RTX 4080 Super 16GB, RAM 64GB DDR5",
                "Hệ thống tản nhiệt nước AIO 360mm vận hành êm ái 24/7 cho tác vụ AI và dựng phim.",
                List.of("pc", "workstation", "ai", "rtx4080"),
                Map.of("cpu", Map.of("model", "Intel Core Ultra 9 285K", "cores", 24),
                        "gpu", Map.of("model", "NVIDIA GeForce RTX 4080 Super", "vramGb", 16),
                        "ram", Map.of("capacityGb", 64, "ramType", "DDR5"),
                        "storage", Map.of("capacityGb", 2048, "storageType", "SSD NVMe Gen4"),
                        "useCases", List.of("DATA_AI", "CREATIVE_DESIGN", "GAMING"))));

        items.add(createTechProduct("MON-LG-27GP-01", "Màn hình Gaming LG UltraGear 27 inch 4K 144Hz Nano IPS",
                "man-hinh-lg-ultragear-27-4k-144hz", monCat, brands.get("LG"),
                new BigDecimal("16990000"), new BigDecimal("13990000"), 22, "/images/products/monitor-4k.jpg",
                "Tấm nền Nano IPS 4K UHD sắc nét, tần số quét 144Hz, 1ms GtG, hỗ trợ G-Sync",
                "Màn hình đa năng cho cả làm việc đồ họa chuẩn màu DCI-P3 98% và chơi game tốc độ cao.",
                List.of("monitor", "lg", "4k", "144hz", "ips"),
                Map.of("display", Map.of("sizeInches", 27.0, "resolution", "4K UHD (3840 x 2160) Nano IPS", "refreshRateHz", 144),
                        "useCases", List.of("GAMING", "CREATIVE_DESIGN", "OFFICE"))));

        items.add(createTechProduct("MON-DELL-U27-02", "Màn hình Đồ Họa Dell UltraSharp 27 inch 4K USB-C Hub",
                "man-hinh-dell-ultrasharp-27-4k-usbc", monCat, brands.get("Dell"),
                new BigDecimal("15490000"), new BigDecimal("13490000"), 18, "/images/products/monitor-4k.jpg",
                "IPS Black tương phản 2000:1, sạc ngược USB-C 90W tiện lợi cho MacBook & Ultrabook",
                "Lựa chọn hàng đầu cho lập trình viên và designer cần không gian hiển thị sắc nét chỉ với 1 dây cáp.",
                List.of("monitor", "dell", "ultrasharp", "4k", "usbc"),
                Map.of("display", Map.of("sizeInches", 27.0, "resolution", "4K UHD (3840 x 2160) IPS Black", "refreshRateHz", 60),
                        "useCases", List.of("OFFICE", "CREATIVE_DESIGN"))));

        items.add(createTechProduct("MON-SAM-G7-03", "Màn hình Samsung Odyssey 32 inch QHD 240Hz",
                "man-hinh-samsung-odyssey-32-qhd-240hz", monCat, brands.get("Samsung"),
                new BigDecimal("14990000"), new BigDecimal("11990000"), 15, "/images/products/monitor-4k.jpg",
                "Tần số quét siêu mượt 240Hz, độ phân giải QHD 2K, HDR600 sống động",
                "Tối ưu trải nghiệm eSports FPS và giải trí đỉnh cao.",
                List.of("monitor", "samsung", "240hz", "qhd"),
                Map.of("display", Map.of("sizeInches", 32.0, "resolution", "QHD (2560 x 1440)", "refreshRateHz", 240),
                        "useCases", List.of("GAMING"))));

        items.add(createTechProduct("CMP-ASUS-4070-01", "Card đồ họa Asus TUF Gaming GeForce RTX 4070 Ti Super 16GB",
                "card-do-hoa-asus-tuf-rtx-4070-ti-super-16gb", compCat, brands.get("Asus"),
                new BigDecimal("25990000"), new BigDecimal("23490000"), 12, "/images/products/component-gpu.jpg",
                "GPU 16GB GDDR6X mạnh mẽ cho game 4K, AI Local LLM & Render 3D",
                "Thiết kế 3 quạt tản nhiệt Axial-tech bền bỉ chuẩn quân đội TUF.",
                List.of("gpu", "vga", "rtx4070ti", "asus"),
                Map.of("gpu", Map.of("model", "NVIDIA GeForce RTX 4070 Ti Super", "vramGb", 16),
                        "useCases", List.of("GAMING", "DATA_AI", "CREATIVE_DESIGN"))));

        items.add(createTechProduct("CMP-SAM-990P-02", "Ổ cứng SSD Samsung 990 PRO 2TB NVMe M.2 PCIe Gen4",
                "ssd-samsung-990-pro-2tb-nvme-gen4", compCat, brands.get("Samsung"),
                new BigDecimal("5490000"), new BigDecimal("4590000"), 35, "/images/products/component-ssd-ram.jpg",
                "Tốc độ đọc 7.450 MB/s, ghi 6.900 MB/s cực nhanh cho Laptop & PC",
                "Nâng cấp dung lượng và tốc độ khởi động Windows/Docker tức thì.",
                List.of("ssd", "nvme", "samsung", "2tb"),
                Map.of("storage", Map.of("capacityGb", 2048, "storageType", "SSD NVMe Gen4"),
                        "useCases", List.of("GAMING", "OFFICE", "DATA_AI"))));

        items.add(createTechProduct("CMP-COR-DDR5-03", "Kit RAM Corsair Vengeance RGB 32GB (2x16GB) DDR5 6000MHz",
                "ram-corsair-vengeance-rgb-32gb-ddr5-6000", compCat, brands.get("Corsair"),
                new BigDecimal("3890000"), new BigDecimal("3290000"), 28, "/images/products/component-ssd-ram.jpg",
                "Hỗ trợ Intel XMP 3.0 & AMD EXPO, tản nhiệt nhôm kèm LED RGB",
                "Đáp ứng đa nhiệm nặng, máy ảo và gaming mượt mà.",
                List.of("ram", "ddr5", "corsair", "32gb"),
                Map.of("ram", Map.of("capacityGb", 32, "ramType", "DDR5 6000MHz"),
                        "useCases", List.of("GAMING", "DATA_AI", "CREATIVE_DESIGN"))));

        items.add(createTechProduct("ACC-LOG-PRO-01", "Combo Bàn phím cơ & Chuột không dây Logitech Pro Wireless",
                "combo-ban-phim-chuot-logitech-pro-wireless", accCat, brands.get("Logitech"),
                new BigDecimal("4990000"), new BigDecimal("4190000"), 40, "/images/products/accessory-gear.jpg",
                "Kết nối Lightspeed độ trễ 1ms, switch tactile êm ái, pin lên đến 70 giờ",
                "Bộ gear không dây tối giản gọn góc làm việc và chiến game chuyên nghiệp.",
                List.of("keyboard", "mouse", "logitech", "wireless"),
                Map.of("useCases", List.of("OFFICE", "GAMING"))));

        items.add(createTechProduct("ACC-COR-K70-02", "Bàn phím cơ Corsair K65 Plus Wireless 75% RGB",
                "ban-phim-co-corsair-k65-plus-wireless", accCat, brands.get("Corsair"),
                new BigDecimal("3690000"), new BigDecimal("3190000"), 25, "/images/products/accessory-gear.jpg",
                "Layout 75% nhỏ gọn, hotswap switch MLX Red bôi trơn sẵn, đa kết nối Bluetooth/2.4GHz",
                "Cảm giác gõ đầm chắc cho lập trình viên và game thủ.",
                List.of("keyboard", "corsair", "wireless", "75%"),
                Map.of("useCases", List.of("OFFICE", "GAMING"))));

        int inserted = 0;
        for (Product p : items) {
            if (!productRepository.existsBySku(p.getSku()) && !productRepository.existsBySlug(p.getSlug())) {
                productRepository.save(p);
                inserted++;
            }
        }
        if (inserted > 0) {
            log.info("Đã chèn thêm {} sản phẩm PC, Màn hình, Linh kiện và Phụ kiện mẫu.", inserted);
        }
    }

    private Product createTechProduct(String sku, String name, String slug,
                                      Category category, Brand brand,
                                      BigDecimal listPrice, BigDecimal salePrice,
                                      int stockQty, String imagePath,
                                      String shortDesc, String fullDesc,
                                      List<String> tags, Map<String, Object> specs) {
        Product p = new Product();
        p.setSku(sku);
        p.setName(name);
        p.setSlug(slug);
        p.setCategoryId(category.getId());
        p.setCategorySlug(category.getSlug().toLowerCase());
        p.setBrandId(brand.getId());
        p.setBrandName(brand.getName());
        p.setListPrice(listPrice);
        p.setSalePrice(salePrice);
        p.setCurrency("VND");
        p.setInventory(new Inventory(stockQty, 0));
        p.setStatus("ACTIVE");
        p.setThumbnailUrl(imagePath);
        p.setImages(List.of(imagePath));
        p.setShortDescription(shortDesc);
        p.setDescription(fullDesc);
        p.setTags(tags);
        p.setAttributes(specs);
        p.setSoldCount(18 + Math.abs(sku.hashCode() % 120));
        p.setRatingSummary(new RatingSummary(4.9, 15));
        p.setIsSynthetic(true);
        p.setDataOrigin("SYNTHETIC");
        p.setCreatedAt(Instant.now());
        p.setUpdatedAt(Instant.now());
        p.recalculateInStock();
        return p;
    }

    private void migrateExistingDummyImages() {
        List<Product> allProducts = productRepository.findAll();
        int updated = 0;
        for (Product p : allProducts) {
            boolean changed = false;
            if (p.getThumbnailUrl() == null || p.getThumbnailUrl().contains("example.com")) {
                String img = resolveLaptopImage(p.getCategorySlug(), p.getBrandName());
                p.setThumbnailUrl(img);
                p.setImages(List.of(img));
                changed = true;
            }
            if ((p.getVariants() == null || p.getVariants().isEmpty()) &&
                    ("laptop-gaming".equalsIgnoreCase(p.getCategorySlug())
                            || "laptop-van-phong".equalsIgnoreCase(p.getCategorySlug())
                            || "laptop".equalsIgnoreCase(p.getCategorySlug()))) {
                p.setVariants(buildDefaultLaptopVariants(
                        p.getSku(), p.getBrandName(),
                        p.getListPrice(), p.getSalePrice(),
                        p.getInventory() != null ? p.getInventory().getQuantity() : 10,
                        p.getAttributes()
                ));
                changed = true;
            }
            if (p.getSoldCount() == null || p.getSoldCount() == 0) {
                p.setSoldCount(15 + Math.abs((p.getSku() != null ? p.getSku() : p.getId()).hashCode() % 140));
                changed = true;
            }
            if (changed) {
                productRepository.save(p);
                updated++;
            }
        }
        if (updated > 0) {
            log.info("Đã chuẩn hóa ảnh cục bộ & biến thể cho {} sản phẩm hiện có trong MongoDB.", updated);
        }
    }

    private Map<String, Object> buildSpecs(
            String cpuModel, int cpuCores, double cpuBoost,
            String gpuModel, int vramGb,
            int ramGb, String ramType,
            int storageGb, String storageType,
            double displayInches, String resolution, int refreshRate,
            double batteryWh, double weightKg,
            List<String> useCases
    ) {
        Map<String, Object> specs = new HashMap<>();

        Map<String, Object> cpu = new HashMap<>();
        cpu.put("model", cpuModel);
        cpu.put("cores", cpuCores);
        cpu.put("boostClockGhz", cpuBoost);
        specs.put("cpu", cpu);

        Map<String, Object> gpu = new HashMap<>();
        gpu.put("model", gpuModel);
        gpu.put("vramGb", vramGb);
        specs.put("gpu", gpu);

        Map<String, Object> ram = new HashMap<>();
        ram.put("capacityGb", ramGb);
        ram.put("ramType", ramType);
        specs.put("ram", ram);

        Map<String, Object> storage = new HashMap<>();
        storage.put("capacityGb", storageGb);
        storage.put("storageType", storageType);
        specs.put("storage", storage);

        Map<String, Object> display = new HashMap<>();
        display.put("sizeInches", displayInches);
        display.put("resolution", resolution);
        display.put("refreshRateHz", refreshRate);
        specs.put("display", display);

        Map<String, Object> battery = new HashMap<>();
        battery.put("capacityWh", batteryWh);
        specs.put("battery", battery);

        Map<String, Object> physical = new HashMap<>();
        physical.put("weightKg", weightKg);
        specs.put("physical", physical);

        specs.put("useCases", useCases);

        return specs;
    }
}

