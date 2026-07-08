# Lakeesha Super Center POS Backend

This is the Spring Boot and MySQL backend for the Lakeesha Super Center Point of Sale (POS) system.

## Technologies Used
*   **Java SDK**: Version 23
*   **Framework**: Spring Boot 3.3.4
*   **Database**: MySQL Server 8.0
*   **Security**: Spring Security & JSON Web Token (JWT)
*   **Documentation**: Springdoc OpenAPI / Swagger UI

---

## Getting Started

### 1. Start the MySQL Service
Ensure your local MySQL service is running. 
*   **Option A**: Run the Windows "Services" application, locate `MySQL80`, right-click and choose **Start**.
*   **Option B**: Open an Administrator Command Prompt/PowerShell and run:
    ```powershell
    net start MySQL80
    ```

### 2. Configure Database Credentials
Open `src/main/resources/application.properties` and verify your MySQL connection settings:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/lakeesha_pos?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=your_mysql_password
```
*(The schema `lakeesha_pos` will be automatically created on application startup if it doesn't exist)*.

### 3. Run the Application
You can run the application inside your preferred Java IDE (such as IntelliJ IDEA, Eclipse, or NetBeans):
1.  Import the project as a **Maven Project**.
2.  Allow the IDE to download dependencies listed in `pom.xml`.
3.  Locate `src/main/java/com/lakeesha/pos/PosApplication.java`, right-click, and select **Run**.

Alternatively, if you have Maven installed on your system command line, navigate to the `backend` folder and run:
```bash
mvn spring-boot:run
```

---

## Database Seeding
On startup, the system checks the database and automatically seeds initial records if they do not exist:
*   **Admin Manager Account**: `admin@lakeesha.com` (Password: `admin123`)
*   **Cashier Account**: `cashier@lakeesha.com` (Password: `cashier123`)
*   **Standard Categories**: Dry Rations, Dairy & Beverages, Household Essentials.
*   **Grocery Items**: Keeri Samba Rice, White Sugar, Red Dhal, Coconut Oil, Sunlight Soap, Anchor Milk Powder, etc.

---

## API Endpoints & Swagger Documentation
Once the backend is running, the interactive Swagger API documentation can be accessed at:
👉 **[http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html)**

### Rest API Highlights
*   `POST /api/auth/register` - Create a new cashier or manager account
*   `POST /api/auth/login` - Login to receive a Bearer JWT Token
*   `GET /api/items` - List all items in catalog (Requires Authentication)
*   `POST /api/items` - Create new item (Requires Admin permission)
*   `POST /api/stock/adjust` - Replenish or adjust item stock levels (Logs audit log)
*   `POST /api/transactions/checkout` - Verify stock limits, log sales, decrement stock, and print transaction receipt
*   `GET /api/transactions/dashboard-stats` - Aggregate LKR Revenue, Profits, transactions, and low stock warnings
