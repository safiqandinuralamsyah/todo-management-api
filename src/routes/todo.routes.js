const express = require("express");
const router = express.Router();
const todoController = require("../controllers/todo.controller");
const {
  createTodoValidator,
  updateTodoValidator,
  todoIdValidator,
  queryTodoValidator
} = require("../validators/todo.validator");
const validate = require("../middlewares/validate.middleware");
const { protect } = require("../middlewares/auth.middleware");
const restrictTo = require("../middlewares/restrictTo.middleware");

// Proteksi seluruh route todo dengan JWT
router.use(protect);

/**
 * @openapi
 * /todos:
 *   post:
 *     tags:
 *       - Todos
 *     summary: Membuat tugas baru
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateTodoInput'
 *     responses:
 *       201:
 *         description: Tugas baru berhasil dibuat
 *       422:
 *         description: Validasi input gagal
 *   get:
 *     tags:
 *       - Todos
 *     summary: Mengambil daftar tugas dengan filtering, sorting, pagination, & search
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, completed]
 *       - in: query
 *         name: completed
 *         schema:
 *           type: string
 *           enum: ["true", "false"]
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [title, created_at, updated_at, dueDate, priority]
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [title, created_at, updated_at, dueDate, priority]
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Daftar tugas berhasil diambil
 */
router
  .route("/")
  .post(createTodoValidator, validate, todoController.createTodo)
  .get(queryTodoValidator, validate, todoController.getTodos);

/**
 * @openapi
 * /todos/admin/all:
 *   delete:
 *     tags:
 *       - Todos
 *     summary: Mengarsipkan seluruh tugas (Khusus Admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Seluruh tugas berhasil diarsipkan
 *       403:
 *         description: Dilarang untuk non-admin
 */
router.delete("/admin/all", restrictTo("admin"), todoController.adminArchiveAll);

/**
 * @openapi
 * /todos/{id}:
 *   get:
 *     tags:
 *       - Todos
 *     summary: Mengambil detail tugas berdasarkan ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Detail tugas
 *       404:
 *         description: Tugas tidak ditemukan
 *   put:
 *     tags:
 *       - Todos
 *     summary: Memperbarui data tugas
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateTodoInput'
 *     responses:
 *       200:
 *         description: Tugas berhasil diperbarui
 *       404:
 *         description: Tugas tidak ditemukan
 *       422:
 *         description: Validasi gagal atau body kosong
 *   delete:
 *     tags:
 *       - Todos
 *     summary: Soft delete tugas
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Tugas berhasil diarsipkan (soft delete)
 *       404:
 *         description: Tugas tidak ditemukan
 */
router
  .route("/:id")
  .get(todoIdValidator, validate, todoController.getTodoById)
  .put(updateTodoValidator, validate, todoController.updateTodo)
  .delete(todoIdValidator, validate, todoController.deleteTodo);

module.exports = router;
