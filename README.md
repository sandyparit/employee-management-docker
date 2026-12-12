# Employee Management System — Angular 16 + Spring Boot + MySQL + Docker

A learning project with three services:
- Angular 16 frontend served by Nginx
- Spring Boot 3 / Java 17 REST API
- MySQL 8 database

## Prerequisites
- Docker Desktop (Windows/macOS) or Docker Engine + Docker Compose plugin (Linux)
- Git (optional)
- Postman (optional)

You do **not** need to install Java, Maven, Node.js, Angular CLI, or MySQL locally to run this project with Docker.

## 1. Start the full application

From this folder, copy `.env.example` to `.env` and adjust the local development password if desired.

Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

macOS/Linux:
```bash
cp .env.example .env
```

Start all services:
```bash
docker compose up --build -d
```

Check status:
```bash
docker compose ps
```

Open:
- Angular UI: http://localhost:4200
- API through Nginx: http://localhost:4200/api/employees
- Direct backend API: http://localhost:8080/api/employees
- MySQL host port: localhost:3306

The API initially returns an empty JSON array: `[]`. Add employees from the UI.

## 2. Useful Docker commands

```bash
# Follow all logs
docker compose logs -f

# Follow backend logs
docker compose logs -f backend

# Follow database logs
docker compose logs -f mysql

# List services
docker compose ps

# Rebuild after source/Dockerfile changes
docker compose up --build -d

# Stop and remove containers/network (keeps named database volume)
docker compose down

# WARNING: also deletes the database volume and all stored employee data
docker compose down -v
```

## 3. API endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/employees` | List employees |
| GET | `/api/employees/{id}` | Get one employee |
| POST | `/api/employees` | Create employee |
| PUT | `/api/employees/{id}` | Update employee |
| DELETE | `/api/employees/{id}` | Delete employee |

Example POST body:
```json
{
  "firstName": "Asha",
  "lastName": "Patil",
  "email": "asha.patil@example.com",
  "department": "Engineering"
}
```

## 4. How the containers communicate

- Your browser opens `http://localhost:4200`.
- Nginx serves Angular static files.
- Requests beginning `/api/` are reverse-proxied by Nginx to `http://backend:8080`.
- `backend` is the Docker Compose service name, resolvable on the Compose network.
- Spring Boot connects to MySQL at `mysql:3306`.
- `mysql` is the MySQL Compose service name. Inside a container, `localhost` means that same container, not another container.

## 5. Database persistence

Compose declares a named volume called `mysql_data`, mounted at `/var/lib/mysql` in the MySQL container. Removing/recreating the MySQL container does not remove this volume. `docker compose down -v` does remove it.

## 6. Configuration

The `.env` file supplies `MYSQL_ROOT_PASSWORD` to Compose. `.env` is ignored by Git. `.env.example` is a safe local-development template only.

Do not use this sample root-password setup in production. Use a dedicated database user, managed secrets, backups, TLS where appropriate, restricted network exposure, and production-grade image/security practices.

## 7. Troubleshooting

### Backend cannot connect to MySQL
1. `docker compose ps` — wait until MySQL is healthy.
2. `docker compose logs mysql`
3. `docker compose logs backend`
4. Verify backend URL is `jdbc:mysql://mysql:3306/employee_db`, not `localhost`.

### Port already in use
Change the left side of the port mapping in `compose.yaml`. For example, `"4201:80"` exposes the frontend at `http://localhost:4201`.

### Frontend shows but API fails
Check `docker compose logs frontend backend`. Confirm Nginx has the `/api/` proxy and that Angular calls `/api`.

### Rebuild after code changes
Run `docker compose up --build -d`. For a clean rebuild, use `docker compose build --no-cache` followed by `docker compose up -d`.

## 8. Project structure

```text
employee-management-docker/
├── compose.yaml
├── .env.example
├── .gitignore
├── README.md
├── employee-backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/example/employee/
│       │   ├── EmployeeApplication.java
│       │   ├── controller/EmployeeController.java
│       │   ├── entity/Employee.java
│       │   ├── repository/EmployeeRepository.java
│       │   └── service/EmployeeService.java
│       └── resources/application.properties
└── employee-frontend/
    ├── Dockerfile
    ├── .dockerignore
    ├── nginx.conf
    ├── package.json
    ├── angular.json
    ├── tsconfig.json
    ├── tsconfig.app.json
    └── src/
        ├── index.html
        ├── main.ts
        └── app/
            ├── app.module.ts
            ├── app.component.ts
            ├── app.component.html
            ├── app.component.css
            ├── employee.model.ts
            └── employee.service.ts
```
