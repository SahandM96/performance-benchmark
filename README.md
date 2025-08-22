# Performance Benchmarking System: Golang vs Node.js

این سیستم برای مقایسه عملکرد دو پیاده‌سازی از سیستم مدیریت کاربران و ردیابی KPI طراحی شده است. سیستم به صورت خودکار تست‌های عملکردی را اجرا کرده و نتایج را مقایسه می‌کند.

## 🚀 ویژگی‌های کلیدی

- **محیط ایزوله**: تمام سرویس‌ها در کانتینرهای Docker اجرا می‌شوند
- **اتوماسیون کامل**: فرایند تست از طریق یک اسکریپت واحد قابل کنترل است
- **گزارش‌دهی خودکار**: نتایج تست‌ها به صورت خودکار ثبت و مقایسه می‌شوند
- **استفاده بهینه از منابع**: هر بار فقط یک نسخه از برنامه اجرا می‌شود

## 📁 ساختار پروژه

```
performance-benchmark/
├── golang-app/                 # برنامه Golang
│   ├── Dockerfile             # Dockerfile برای Golang
│   ├── main.go                # فایل اصلی برنامه
│   ├── models/                # مدل‌های دیتابیس
│   ├── controller/            # کنترلرها
│   └── db/                    # تنظیمات دیتابیس
├── nodejs-app/                # برنامه Node.js
│   ├── Dockerfile             # Dockerfile برای Node.js
│   ├── index.js               # فایل اصلی برنامه
│   ├── models/                # مدل‌های Sequelize
│   ├── routes/                # مسیرهای API
│   └── config/                # تنظیمات
├── jmeter-tests/              # فایل‌های تست JMeter
│   └── test-plan.jmx         # طرح تست اصلی
├── reports/                   # نتایج تست‌ها
├── docker-compose.go.yml      # Docker Compose برای Golang
├── docker-compose.node.yml    # Docker Compose برای Node.js
├── run_tests.sh              # اسکریپت اصلی تست
├── analyze_results.py         # اسکریپت تحلیل نتایج
└── README.md                  # این فایل
```

## 🛠️ پیش‌نیازها

### نرم‌افزارهای مورد نیاز

1. **Docker & Docker Compose**
   ```bash
   # Ubuntu/Debian
   sudo apt-get update
   sudo apt-get install docker.io docker-compose
   
   # Manjaro/Arch
   sudo pacman -S docker docker-compose
   ```

2. **Python 3.7+**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install python3 python3-pip
   
   # Manjaro/Arch
   sudo pacman -S python python-pip
   ```

3. **JMeter 5.6.3** (به صورت خودکار دانلود می‌شود)

### تنظیمات Docker

```bash
# اضافه کردن کاربر به گروه docker
sudo usermod -aG docker $USER

# راه‌اندازی سرویس Docker
sudo systemctl start docker
sudo systemctl enable docker

# راه‌اندازی مجدد سیستم (اختیاری)
sudo reboot
```

## 🚀 نحوه اجرا

### 1. کلون کردن پروژه

```bash
git clone <repository-url>
cd performance-benchmark
```

### 2. اجرای کامل تست‌ها

```bash
# اجرای اسکریپت اصلی
./run_tests.sh
```

این اسکریپت به صورت خودکار:
- Docker را بررسی می‌کند
- JMeter را دانلود و نصب می‌کند
- تست‌های Golang را اجرا می‌کند
- تست‌های Node.js را اجرا می‌کند
- گزارش مقایسه‌ای تولید می‌کند

### 3. اجرای دستی تست‌ها

#### تست Golang
```bash
# راه‌اندازی سرویس‌ها
docker-compose -f docker-compose.go.yml up -d --build

# بررسی وضعیت
docker-compose -f docker-compose.go.yml ps

# اجرای تست با JMeter
./apache-jmeter-5.6.3/bin/jmeter -n -t jmeter-tests/test-plan.jmx -l reports/golang_results.jtl

# توقف سرویس‌ها
docker-compose -f docker-compose.go.yml down
```

#### تست Node.js
```bash
# راه‌اندازی سرویس‌ها
docker-compose -f docker-compose.node.yml up -d --build

# بررسی وضعیت
docker-compose -f docker-compose.node.yml ps

# اجرای تست با JMeter
./apache-jmeter-5.6.3/bin/jmeter -n -t jmeter-tests/test-plan.jmx -l reports/nodejs_results.jtl

# توقف سرویس‌ها
docker-compose -f docker-compose.node.yml down
```

### 4. تحلیل نتایج

```bash
# تحلیل خودکار نتایج
python3 analyze_results.py

# یا اجرای مستقیم
./analyze_results.py
```

## 📊 تست‌های JMeter

### طرح تست

فایل `test-plan.jmx` شامل تست‌های زیر است:

1. **User Management Tests**
   - 50 کاربر همزمان
   - 10 حلقه تست
   - تست‌های ثبت‌نام و ورود کاربر

2. **KPI Management Tests**
   - 30 کاربر همزمان
   - 5 حلقه تست
   - تست‌های دریافت KPI

### معیارهای اندازه‌گیری

- **Response Time**: زمان پاسخ‌دهی (میلی‌ثانیه)
- **Throughput**: تعداد درخواست در ثانیه
- **Error Rate**: نرخ خطا
- **Success Rate**: نرخ موفقیت

## 📈 گزارش‌ها

### گزارش‌های تولید شده

1. **`performance_report.txt`**: گزارش ساده و خلاصه
2. **`detailed_performance_report.txt`**: گزارش تفصیلی با تحلیل کامل
3. **`golang_results.jtl`**: نتایج خام تست Golang
4. **`nodejs_results.jtl`**: نتایج خام تست Node.js

### محتوای گزارش تفصیلی

- آمار درخواست‌ها
- معیارهای زمان پاسخ‌دهی (Min, Max, Avg, Median, P95, P99)
- مقایسه عملکرد
- توصیه‌های انتخاب تکنولوژی
- نکات فنی

## 🔧 تنظیمات پیشرفته

### تغییر پارامترهای تست

برای تغییر پارامترهای تست، فایل `test-plan.jmx` را ویرایش کنید:

- **تعداد کاربران همزمان**: `num_threads`
- **تعداد حلقه‌ها**: `loops`
- **زمان ramp-up**: `ramp_time`

### تنظیمات Docker

برای تغییر تنظیمات Docker، فایل‌های `docker-compose.*.yml` را ویرایش کنید:

- **پورت‌ها**: `ports`
- **متغیرهای محیطی**: `environment`
- **منابع**: `deploy.resources`

### تنظیمات دیتابیس

```yaml
# در docker-compose.yml
environment:
  POSTGRES_DB: kpi_benchmark
  POSTGRES_USER: postgres
  POSTGRES_PASSWORD: password
```

## 🐛 عیب‌یابی

### مشکلات رایج

1. **Docker در حال اجرا نیست**
   ```bash
   sudo systemctl start docker
   ```

2. **خطای دسترسی به Docker**
   ```bash
   sudo usermod -aG docker $USER
   # راه‌اندازی مجدد سیستم
   ```

3. **پورت 8080 در حال استفاده است**
   ```bash
   # بررسی پورت‌های در حال استفاده
   sudo netstat -tlnp | grep :8080
   
   # تغییر پورت در docker-compose.yml
   ports:
     - "8081:8080"  # پورت 8081 میزبان
   ```

4. **خطای JMeter**
   ```bash
   # بررسی فایل‌های JMeter
   ls -la apache-jmeter-5.6.3/bin/
   
   # دانلود مجدد JMeter
   rm -rf apache-jmeter-5.6.3
   ./run_tests.sh
   ```

### لاگ‌ها

```bash
# لاگ‌های Golang
docker-compose -f docker-compose.go.yml logs go-app

# لاگ‌های Node.js
docker-compose -f docker-compose.node.yml logs node-app

# لاگ‌های دیتابیس
docker-compose -f docker-compose.go.yml logs postgres
```

## 📝 API Endpoints

### Golang Application

- `POST /register` - ثبت‌نام کاربر
- `POST /login` - ورود کاربر
- `GET /profile` - پروفایل کاربر (نیاز به احراز هویت)
- `POST /kpis` - ایجاد KPI (نیاز به دسترسی ادمین)
- `PUT /kpis/:id/assign` - تخصیص KPI (نیاز به دسترسی ادمین)
- `PUT /kpis/:id/evaluate` - ارزیابی KPI (نیاز به دسترسی ادمین)
- `GET /kpis` - دریافت لیست KPI

### Node.js Application

- `POST /api/auth/register` - ثبت‌نام کاربر
- `POST /api/auth/login` - ورود کاربر
- `GET /api/users/profile` - پروفایل کاربر (نیاز به احراز هویت)
- `POST /api/kpis` - ایجاد KPI (نیاز به دسترسی ادمین)
- `PUT /api/kpis/:id` - به‌روزرسانی KPI (نیاز به دسترسی ادمین)
- `GET /api/kpis` - دریافت لیست KPI
- `GET /health` - بررسی وضعیت سرویس

## 🔒 امنیت

- تمام سرویس‌ها در کانتینرهای ایزوله اجرا می‌شوند
- رمزهای عبور با bcrypt هش می‌شوند
- احراز هویت JWT برای endpoint های محافظت شده
- کنترل دسترسی بر اساس نقش (Role-Based Access Control)

## 📊 نتایج نمونه

```
================================================================================
                    PERFORMANCE BENCHMARK REPORT
                    Golang vs Node.js KPI System
================================================================================

GOLANG APPLICATION:
Total Requests: 800
Average Response Time: 45.2ms
Throughput: 13.3 req/sec

NODE.JS APPLICATION:
Total Requests: 800
Average Response Time: 67.8ms
Throughput: 13.3 req/sec

================================================================================
                              PERFORMANCE COMPARISON
================================================================================

Response Time Comparison:
  Average Response Time:
    Golang: 45.2 ms
    Node.js: 67.8 ms
    Difference: 22.6 ms
    Golang is FASTER

🏆 Golang wins in Response Time!
🏆 Both have similar Throughput!
```

## 🤝 مشارکت

برای مشارکت در بهبود این سیستم:

1. Fork کنید
2. Branch جدید ایجاد کنید
3. تغییرات را commit کنید
4. Pull Request ارسال کنید

## 📄 مجوز

این پروژه تحت مجوز MIT منتشر شده است.

## 📞 پشتیبانی

برای سوالات و مشکلات:
- Issue در GitHub ایجاد کنید
- مستندات را بررسی کنید
- لاگ‌های سیستم را بررسی کنید

---

**نکته**: این سیستم برای تست‌های عملکردی طراحی شده و نباید در محیط تولید استفاده شود. 