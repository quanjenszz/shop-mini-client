import * as products from "../models/product.model.js";
import { HttpError } from "../utils/HttpError.js";

export async function getAll(req, res) {
  res.json(await products.findAll(req.valid.query));
}

export async function getById(req, res) {
  const product = await products.findById(req.valid.params.id);
  if (!product) throw new HttpError(404, "Không tìm thấy sản phẩm");
  res.json(product);
}

export async function create(req, res) {
  res.status(201).json(await products.create(req.valid.body));
}

export async function update(req, res) {
  const product = await products.update(req.valid.params.id, req.valid.body);
  if (!product) throw new HttpError(404, "Không tìm thấy sản phẩm");
  res.json(product);
}

export async function remove(req, res) {
  if (!(await products.remove(req.valid.params.id))) {
    throw new HttpError(404, "Không tìm thấy sản phẩm");
  }
  res.status(204).end();
}
