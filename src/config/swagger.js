const path = require("path");
const fs = require("fs");
const swaggerJSDoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const routesGlob = path.join(__dirname, "../routes/*.js").replace(/\\/g, "/");

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Todo List Management REST API",
      version: "1.0.0",
      description:
        "Production-ready REST API for Todo List Management with JWT Authentication, Role-Based Access Control, Soft Delete, Activity Logging, and API Key Machine-to-Machine Integration."
    },
    servers: [
      {
        url: "/api",
        description: "Base API Path"
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your Bearer token in the format: Bearer <token>"
        },
        apiKeyAuth: {
          type: "apiKey",
          in: "header",
          name: "x-api-key",
          description: "Enter your machine-to-machine API key in the x-api-key header"
        }
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            _id: { type: "string", example: "654e9bc2a02b1f8c12345670" },
            name: { type: "string", example: "Budi Santoso" },
            email: { type: "string", format: "email", example: "budi@todoapp.id" },
            role: { type: "string", enum: ["user", "admin"], example: "user" },
            archived: { type: "boolean", example: false },
            created_by: { type: "string", nullable: true },
            updated_by: { type: "string", nullable: true },
            created_at: { type: "string", format: "date-time" },
            updated_at: { type: "string", format: "date-time" }
          }
        },
        Category: {
          type: "object",
          properties: {
            _id: { type: "string", example: "654e9bc2a02b1f8c12345678" },
            name: { type: "string", example: "Pekerjaan & Proyek Kantor" },
            description: { type: "string", example: "Daftar tugas operasional dan target deadline kantor" },
            color: { type: "string", example: "#3B82F6" },
            owner: { type: "string", example: "654e9bc2a02b1f8c12345670" },
            archived: { type: "boolean", example: false },
            created_by: { type: "string" },
            updated_by: { type: "string" },
            created_at: { type: "string", format: "date-time" },
            updated_at: { type: "string", format: "date-time" }
          }
        },
        Todo: {
          type: "object",
          properties: {
            _id: { type: "string", example: "654e9bc2a02b1f8c12345699" },
            title: { type: "string", example: "Menyusun Laporan Keuangan Q4" },
            description: { type: "string", example: "Rekapitulasi transaksi dan neraca rugi laba akhir tahun" },
            completed: { type: "boolean", example: false },
            priority: { type: "string", enum: ["low", "medium", "high"], example: "high" },
            dueDate: { type: "string", format: "date-time", nullable: true, example: "2026-12-31T23:59:59.000Z" },
            category: { type: "string", nullable: true, example: "654e9bc2a02b1f8c12345678" },
            owner: { type: "string", example: "654e9bc2a02b1f8c12345670" },
            archived: { type: "boolean", example: false },
            created_by: { type: "string" },
            updated_by: { type: "string" },
            created_at: { type: "string", format: "date-time" },
            updated_at: { type: "string", format: "date-time" }
          }
        },
        ActivityLog: {
          type: "object",
          properties: {
            _id: { type: "string", example: "654e9bc2a02b1f8c12345701" },
            action: {
              type: "string",
              enum: [
                "CREATE_TODO",
                "UPDATE_TODO",
                "DELETE_TODO",
                "CREATE_CATEGORY",
                "UPDATE_CATEGORY",
                "DELETE_CATEGORY"
              ],
              example: "CREATE_TODO"
            },
            todoId: { type: "string", nullable: true },
            categoryId: { type: "string", nullable: true },
            userId: { type: "string" },
            details: { type: "string", example: "Membuat tugas baru: \"Menyusun Laporan Keuangan Q4\"" },
            metadata: { type: "object" },
            archived: { type: "boolean", example: false },
            created_by: { type: "string" },
            updated_by: { type: "string" },
            created_at: { type: "string", format: "date-time" },
            updated_at: { type: "string", format: "date-time" }
          }
        },
        RegisterInput: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: { type: "string", example: "Budi Santoso" },
            email: { type: "string", format: "email", example: "budi@todoapp.id" },
            password: { type: "string", minLength: 6, example: "User123!" }
          }
        },
        LoginInput: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email", example: "budi@todoapp.id" },
            password: { type: "string", example: "User123!" }
          }
        },
        RefreshTokenInput: {
          type: "object",
          required: ["refreshToken"],
          properties: {
            refreshToken: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }
          }
        },
        CreateCategoryInput: {
          type: "object",
          required: ["name"],
          properties: {
            name: { type: "string", example: "Pekerjaan & Proyek Kantor" },
            description: { type: "string", example: "Daftar tugas operasional dan target deadline kantor" },
            color: { type: "string", example: "#3B82F6" }
          }
        },
        UpdateCategoryInput: {
          type: "object",
          properties: {
            name: { type: "string", example: "Pekerjaan & Proyek Kantor (Updated)" },
            description: { type: "string", example: "Daftar tugas prioritas Q4" },
            color: { type: "string", example: "#1D4ED8" }
          }
        },
        CreateTodoInput: {
          type: "object",
          required: ["title"],
          properties: {
            title: { type: "string", example: "Menyusun Laporan Keuangan Q4" },
            description: { type: "string", example: "Rekapitulasi transaksi dan neraca rugi laba akhir tahun" },
            completed: { type: "boolean", example: false },
            priority: { type: "string", enum: ["low", "medium", "high"], example: "high" },
            dueDate: { type: "string", format: "date-time", nullable: true, example: "2026-12-31T23:59:59.000Z" },
            category: { type: "string", nullable: true, description: "Opsional - ID kategori MongoDB", example: "654e9bc2a02b1f8c12345678" }
          }
        },
        UpdateTodoInput: {
          type: "object",
          properties: {
            title: { type: "string", example: "Menyusun Laporan Keuangan Q4 (Final)" },
            description: { type: "string", example: "Sudah diverifikasi tim finance" },
            completed: { type: "boolean", example: true },
            priority: { type: "string", enum: ["low", "medium", "high"], example: "high" },
            dueDate: { type: "string", format: "date-time", nullable: true, example: "2026-12-31T23:59:59.000Z" },
            category: { type: "string", nullable: true, example: "654e9bc2a02b1f8c12345678" }
          }
        },
        ErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Validasi input gagal" },
            errors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  field: { type: "string" },
                  message: { type: "string" }
                }
              }
            }
          }
        }
      }
    }
  },
  apis: [routesGlob]
};

let swaggerSpec;
const specPath = path.join(__dirname, "swaggerSpec.json");
if (fs.existsSync(specPath)) {
  try {
    swaggerSpec = JSON.parse(fs.readFileSync(specPath, "utf8"));
  } catch (e) {
    swaggerSpec = null;
  }
}

if (!swaggerSpec) {
  swaggerSpec = swaggerJSDoc(swaggerOptions);
}

const getSwaggerHtml = (spec) => `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Todo List Management API — Swagger UI</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui.min.css" />
  <style>
    html { box-sizing: border-box; overflow-y: scroll; }
    *, *:before, *:after { box-sizing: inherit; }
    body { margin: 0; background: #fafafa; font-family: sans-serif; }
    .swagger-ui .topbar { display: none; }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-bundle.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-standalone-preset.js"></script>
  <script>
    window.onload = function() {
      var specData = ${JSON.stringify(spec).replace(/</g, "\\u003c")};
      window.ui = SwaggerUIBundle({
        spec: specData,
        dom_id: '#swagger-ui',
        deepLinking: true,
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset
        ],
        layout: "BaseLayout"
      });
    };
  </script>
</body>
</html>`;

const setupSwagger = (app) => {
  app.get("/api-docs.json", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });

  app.get(["/api-docs", "/api-docs/"], (req, res) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(getSwaggerHtml(swaggerSpec));
  });

  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};

module.exports = { setupSwagger, swaggerSpec, swaggerOptions };
