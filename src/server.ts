import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import { URL } from "node:url";

interface Book {
  id: number;
  title: string;
  author: string;
  publicationYear: number;
  available: boolean;
}

const PORT = Number(process.env.PORT ?? 3000);

const books: Book[] = [
  {
    id: 1,
    title: "Clean Code",
    author: "Robert C. Martin",
    publicationYear: 2008,
    available: true,
  },
  {
    id: 2,
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt y David Thomas",
    publicationYear: 1999,
    available: false,
  },
];

function sendJson(
  response: ServerResponse,
  statusCode: number,
  payload: unknown,
): void {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });

  response.end(JSON.stringify(payload));
}

async function readJsonBody(
  request: IncomingMessage,
): Promise<unknown> {
  const chunks: Buffer[] = [];

  for await (const chunk of request) {
    chunks.push(
      Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk),
    );
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(
    Buffer.concat(chunks).toString("utf-8"),
  );
}

const server = createServer(async (request, response) => {
  try {
    const method = request.method ?? "GET";

    const requestUrl = new URL(
      request.url ?? "/",
      `http://${request.headers.host ?? "localhost"}`,
    );

    const { pathname, searchParams } = requestUrl;

    if (method === "GET" && pathname === "/api/health") {
      sendJson(response, 200, {
        status: "ok",
        booksInMemory: books.length,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const parts = pathname.split("/");

    if (
      method === "GET" &&
      parts[1] === "api" &&
      parts[2] === "books" &&
      parts.length === 4
    ) {
      const bookId = Number(parts[3]);

      if (Number.isNaN(bookId)) {
        sendJson(response, 400, {
          error: "INVALID_ID",
          message: "El bookId debe ser un número",
        });
        return;
      }

      const book = books.find((book) => book.id === bookId);

      if (!book) {
        sendJson(response, 404, {
          error: "BOOK_NOT_FOUND",
          message: "El libro no existe",
        });
        return;
      }

      sendJson(response, 200, {
        book,
      });
      return;
    }

    if (
      method === "GET" &&
      pathname === "/api/books" &&
      searchParams.has("author")
    ) {
      const author = searchParams.get("author");

      const filteredBooks = books.filter(
        (book) =>
          book.author.toLowerCase() ===
          author?.toLowerCase(),
      );

      sendJson(response, 200, {
        books: filteredBooks,
      });
      return;
    }

    if (
      method === "GET" &&
      pathname === "/api/books" &&
      searchParams.has("available")
    ) {
      const available = searchParams.get("available");

      if (available !== "true" && available !== "false") {
        sendJson(response, 400, {
          error: "INVALID_AVAILABLE",
          message:
            "El parámetro available debe ser true o false",
        });
        return;
      }

      const isAvailable = available === "true";

      const filteredBooks = books.filter(
        (book) => book.available === isAvailable,
      );

      sendJson(response, 200, {
        books: filteredBooks,
      });
      return;
    }

    if (
      method === "GET" &&
      pathname === "/api/books" &&
      !searchParams.has("author") &&
      !searchParams.has("available")
    ) {
      sendJson(response, 200, {
        books,
      });
      return;
    }


    if (method === "POST" && pathname === "/api/books") {
      const body = await readJsonBody(request);

      const newBook = body as Omit<Book, "id">;

      const book: Book = {
        id:
          books.length > 0
            ? Math.max(...books.map((book) => book.id)) + 1
            : 1,
        title: newBook.title,
        author: newBook.author,
        publicationYear: newBook.publicationYear,
        available: newBook.available,
      };

      books.push(book);

      sendJson(response, 201, {
        book,
      });

      return;
    }
    if (
      method === "PATCH" &&
      parts[1] === "api" &&
      parts[2] === "books" &&
      parts.length === 4
    ) {
      const bookId = Number(parts[3]);

      if (Number.isNaN(bookId)) {
        sendJson(response, 400, {
          error: "INVALID_ID",
          message: "El bookId debe ser un número",
        });
        return;
      }

      const book = books.find(
        (book) => book.id === bookId,
      );

      if (!book) {
        sendJson(response, 404, {
          error: "BOOK_NOT_FOUND",
          message: "El libro no existe",
        });
        return;
      }

      const body = await readJsonBody(request);

      if (
        typeof body !== "object" ||
        body === null
      ) {
        sendJson(response, 400, {
          error: "INVALID_BODY",
          message: "El body debe ser un objeto JSON",
        });
        return;
      }

      const data = body as Partial<Book>;

      if (data.title !== undefined) {
        book.title = data.title;
      }

      if (data.author !== undefined) {
        book.author = data.author;
      }

      if (data.publicationYear !== undefined) {
        book.publicationYear = data.publicationYear;
      }

      if (data.available !== undefined) {
        book.available = data.available;
      }

      sendJson(response, 200, {
        book,
      });

      return;
    }

    if (
      method === "DELETE" &&
      parts[1] === "api" &&
      parts[2] === "books" &&
      parts.length === 4
    ) {
      const bookId = Number(parts[3]);

      if (Number.isNaN(bookId)) {
        sendJson(response, 400, {
          error: "INVALID_ID",
          message: "El bookId debe ser un número",
        });
        return;
      }

      const bookIndex = books.findIndex(
        (book) => book.id === bookId,
      );

      if (bookIndex === -1) {
        sendJson(response, 404, {
          error: "BOOK_NOT_FOUND",
          message: "El libro no existe",
        });
        return;
      }

      books.splice(bookIndex, 1);

      response.writeHead(204);
      response.end();

      return;
    }

    // Ruta no encontrada
    sendJson(response, 404, {
      error: "ROUTE_NOT_FOUND",
      message: "La ruta solicitada no existe",
      method,
      path: pathname,
    });
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      sendJson(response, 400, {
        error: "INVALID_JSON",
        message: "El body contiene un JSON inválido",
      });
      return;
    }

    console.error("Error inesperado:", error);

    sendJson(response, 500, {
      error: "INTERNAL_SERVER_ERROR",
      message: "Ocurrió un error interno",
    });
  }
});

server.listen(PORT, () => {
  console.log(
    `Servidor disponible en http://localhost:${PORT}`,
  );
});