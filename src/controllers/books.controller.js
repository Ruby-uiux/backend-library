import { prisma } from "../db.js";

export function buildWhere(query) {
  const where = {};

  if (query.authorId) {
    const id = Number(query.authorId);
    if (!Number.isInteger(id)) {
      throw { status: 400, message: "authorId тоо байх ёстой" };
    }
    where.authorId = id;
  }

  if (query.available !== undefined) {
    if (query.available !== "true" && query.available !== "false") {
      throw { status: 400, message: "available true эсвэл false байх ёстой" };
    }
    where.isAvailable = query.available === "true";
  }

  if (query.q) {
    where.title = { contains: query.q, mode: "insensitive" };
  }

  if (query.author) {
    where.author = {
      name: { contains: query.author, mode: "insensitive" }
    };
  }

  const price = {};
  if (query.minPrice !== undefined) {
    const minPrice = Number(query.minPrice);
    if (!Number.isFinite(minPrice)) {
      throw { status: 400, message: "minPrice тоо байх ёстой" };
    }
    price.gte = minPrice;
  }
  if (query.maxPrice !== undefined) {
    const maxPrice = Number(query.maxPrice);
    if (!Number.isFinite(maxPrice)) {
      throw { status: 400, message: "maxPrice тоо байх ёстой" };
    }
    price.lte = maxPrice;
  }
  if (Object.keys(price).length > 0) {
    where.price = price;
  }

  return where;
}

export function buildOrderBy(query) {
  const allowed = ["title", "price", "createdAt"];
  const sort = allowed.includes(query.sort) ? query.sort : "createdAt";
  const order = query.order === "asc" ? "asc" : "desc";
  return { [sort]: order };
}

export function getPaging(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  return { page, limit, skip: (page - 1) * limit };
}

export async function list(req, res) {
  const { page, limit, skip } = getPaging(req.query);
  const where = buildWhere(req.query);
  const orderBy = buildOrderBy(req.query);

  const [books, total] = await Promise.all([
    prisma.book.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: { author: true }
    }),
    prisma.book.count({ where })
  ]);

  const pages = Math.ceil(total / limit);
  res.json({
    data: books,
    meta: {
      page,
      limit,
      total,
      pages,
      hasNext: page < pages,
      hasPrev: page > 1
    }
  });
}

export async function getOne(req, res) {
  const book = await prisma.book.findUnique({
    where: { id: Number(req.params.id) },
    include: { author: true }
  });
  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }
  res.json(book);
}

export async function create(req, res) {
  const { title, price, authorId, author, isAvailable } = req.body;
  if (!title) {
    return res.status(400).json({ message: "title is required" });
  }

  let resolvedAuthorId = Number(authorId);
  if (authorId === undefined && typeof author === "string" && author.trim()) {
    const existingAuthor = await prisma.author.findFirst({
      where: { name: author.trim() }
    });
    if (existingAuthor) {
      resolvedAuthorId = existingAuthor.id;
    } else {
      const createdAuthor = await prisma.author.create({
        data: { name: author.trim() }
      });
      resolvedAuthorId = createdAuthor.id;
    }
  }
  if (!Number.isInteger(resolvedAuthorId)) {
    throw { status: 400, message: "authorId тоо байх ёстой" };
  }

  const book = await prisma.book.create({
    data: { title, price, authorId: resolvedAuthorId, isAvailable },
    include: { author: true }
  });
  res.status(201).json(book);
}

export async function update(req, res) {
  try {
    const data = { ...req.body };
    if (data.authorId !== undefined) {
      data.authorId = Number(data.authorId);
      if (!Number.isInteger(data.authorId)) {
        throw { status: 400, message: "authorId тоо байх ёстой" };
      }
    }
    if (typeof data.author === "string" && data.author.trim()) {
      let author = await prisma.author.findFirst({
        where: { name: data.author.trim() }
      });
      if (!author) {
        author = await prisma.author.create({
          data: { name: data.author.trim() }
        });
      }
      data.authorId = author.id;
    }
    delete data.author;

    const updated = await prisma.book.update({
      where: { id: Number(req.params.id) },
      data,
      include: { author: true }
    });
    res.json(updated);
  } catch (error) {
    if (error?.code === "P2025") {
      return res.status(404).json({ message: "Book not found" });
    }
    throw error;
  }
}

export async function remove(req, res) {
  try {
    await prisma.book.delete({
      where: { id: Number(req.params.id) }
    });
    res.status(204).send();
  } catch (error) {
    if (error?.code === "P2025") {
      return res.status(404).json({ message: "Book not found" });
    }
    throw error;
  }
}
