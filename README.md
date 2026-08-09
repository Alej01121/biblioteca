# 📚 API de Biblioteca HTTP

API REST desarrollada con Node.js y TypeScript para gestionar una colección de libros en memoria.

La API permite consultar, filtrar, crear, actualizar y eliminar libros.

---

## 🚀 Tecnologías utilizadas

- Node.js
- TypeScript
- HTTP nativo de Node.js
- JSON
- Arrays en memoria

---

## ▶️ Ejecución del proyecto

Instalar dependencias:

```bash
npm install
```

Ejecutar en modo desarrollo:

```bash
npm run dev
```

Compilar TypeScript:

```bash
npm run build
```

Ejecutar la versión compilada:

```bash
npm start
```

Servidor disponible en:

```text
http://localhost:3000
```

---

# 📖 Modelo de datos

Cada libro tiene la siguiente estructura:

```json
{
  "id": 1,
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "publicationYear": 2008,
  "available": true
}
```

| Campo | Tipo | Descripción |
|---------|---------|---------|
| id | number | Identificador único |
| title | string | Título del libro |
| author | string | Autor del libro |
| publicationYear | number | Año de publicación |
| available | boolean | Disponibilidad del libro |

---

# 🔌 Endpoints

## 1. Estado del servidor

### GET /api/health

Permite verificar que el servidor está funcionando correctamente.

### Ejemplo

```http
GET /api/health
```

### Respuesta

```json
{
  "status": "ok",
  "booksInMemory": 2,
  "timestamp": "2026-08-08T17:00:00.000Z"
}
```

Código HTTP:

```text
200 OK
```

---

# 📚 Libros

## 2. Obtener todos los libros

### GET /api/books

Retorna todos los libros almacenados en memoria.

### Ejemplo

```http
GET /api/books
```

### Respuesta

```json
{
  "books": [
    {
      "id": 1,
      "title": "Clean Code",
      "author": "Robert C. Martin",
      "publicationYear": 2008,
      "available": true
    },
    {
      "id": 2,
      "title": "The Pragmatic Programmer",
      "author": "Andrew Hunt y David Thomas",
      "publicationYear": 1999,
      "available": false
    }
  ]
}
```

Código HTTP:

```text
200 OK
```

---

## 3. Filtrar libros por autor

### GET /api/books?author=...

Permite consultar únicamente los libros de un autor específico.

### Ejemplo

```http
GET /api/books?author=Robert%20C.%20Martin
```

### Respuesta

```json
{
  "books": [
    {
      "id": 1,
      "title": "Clean Code",
      "author": "Robert C. Martin",
      "publicationYear": 2008,
      "available": true
    }
  ]
}
```

Código HTTP:

```text
200 OK
```

---

## 4. Filtrar libros por disponibilidad

### GET /api/books?available=true

Permite consultar los libros disponibles o no disponibles.

### Ejemplos

```http
GET /api/books?available=true
```

```http
GET /api/books?available=false
```

### Respuesta

```json
{
  "books": [
    {
      "id": 1,
      "title": "Clean Code",
      "author": "Robert C. Martin",
      "publicationYear": 2008,
      "available": true
    }
  ]
}
```

Código HTTP:

```text
200 OK
```

### Error

```http
GET /api/books?available=hola
```

Respuesta:

```json
{
  "error": "INVALID_AVAILABLE",
  "message": "El parámetro available debe ser true o false"
}
```

Código HTTP:

```text
400 Bad Request
```

---

## 5. Obtener un libro por ID

### GET /api/books/:bookId

Obtiene un único libro a partir de su identificador.

### Ejemplo

```http
GET /api/books/1
```

### Respuesta

```json
{
  "book": {
    "id": 1,
    "title": "Clean Code",
    "author": "Robert C. Martin",
    "publicationYear": 2008,
    "available": true
  }
}
```

Código HTTP:

```text
200 OK
```

### ID inválido

```http
GET /api/books/abc
```

Respuesta:

```json
{
  "error": "INVALID_ID",
  "message": "El bookId debe ser un número"
}
```

Código HTTP:

```text
400 Bad Request
```

### Libro inexistente

```http
GET /api/books/999
```

Respuesta:

```json
{
  "error": "BOOK_NOT_FOUND",
  "message": "El libro no existe"
}
```

Código HTTP:

```text
404 Not Found
```

---

## 6. Crear un libro

### POST /api/books

Permite registrar un nuevo libro.

### Body

```json
{
  "title": "El Hobbit",
  "author": "J.R.R. Tolkien",
  "publicationYear": 1937,
  "available": true
}
```

### Respuesta

```json
{
  "book": {
    "id": 3,
    "title": "El Hobbit",
    "author": "J.R.R. Tolkien",
    "publicationYear": 1937,
    "available": true
  }
}
```

Código HTTP:

```text
201 Created
```

---

## 7. Actualizar parcialmente un libro

### PATCH /api/books/:bookId

Permite modificar uno o varios campos de un libro.

### Ejemplo

```http
PATCH /api/books/1
```

Body:

```json
{
  "available": false
}
```

### Respuesta

```json
{
  "book": {
    "id": 1,
    "title": "Clean Code",
    "author": "Robert C. Martin",
    "publicationYear": 2008,
    "available": false
  }
}
```

Código HTTP:

```text
200 OK
```

---

## 8. Eliminar un libro

### DELETE /api/books/:bookId

Permite eliminar un libro utilizando su identificador.

### Ejemplo

```http
DELETE /api/books/2
```

### Respuesta

```text
204 No Content
```

### Libro inexistente

```http
DELETE /api/books/999
```

Respuesta:

```json
{
  "error": "BOOK_NOT_FOUND",
  "message": "El libro no existe"
}
```

Código HTTP:

```text
404 Not Found
```

---

# ❌ Manejo de errores

## Ruta inexistente

```http
GET /api/peliculas
```

Respuesta:

```json
{
  "error": "ROUTE_NOT_FOUND",
  "message": "La ruta solicitada no existe",
  "method": "GET",
  "path": "/api/peliculas"
}
```

Código HTTP:

```text
404 Not Found
```

---

## JSON inválido

Respuesta:

```json
{
  "error": "INVALID_JSON",
  "message": "El body contiene un JSON inválido"
}
```

Código HTTP:

```text
400 Bad Request
```

---

## Error interno del servidor

Respuesta:

```json
{
  "error": "INTERNAL_SERVER_ERROR",
  "message": "Ocurrió un error interno"
}
```

Código HTTP:

```text
500 Internal Server Error
```

---

# 📊 Resumen de endpoints

| Método | Endpoint | Descripción |
|----------|----------|----------|
| GET | /api/health | Estado del servidor |
| GET | /api/books | Obtener todos los libros |
| GET | /api/books?author=... | Filtrar por autor |
| GET | /api/books?available=true | Filtrar por disponibilidad |
| GET | /api/books/:bookId | Obtener libro por ID |
| POST | /api/books | Crear libro |
| PATCH | /api/books/:bookId | Actualizar parcialmente un libro |
| DELETE | /api/books/:bookId | Eliminar un libro |

---

# 📌 Códigos HTTP utilizados

| Código | Significado |
|----------|----------|
| 200 | OK |
| 201 | Created |
| 204 | No Content |
| 400 | Bad Request |
| 404 | Not Found |
| 500 | Internal Server Error |

---

# 🧠 Conceptos aplicados

- HTTP
- Node.js
- TypeScript
- JSON
- Path Parameters
- Query Parameters
- Request Body
- Response Body
- Status Codes
- API REST
- CRUD