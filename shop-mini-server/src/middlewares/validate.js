export function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      return res.status(400).json({
        message: "Dữ liệu không hợp lệ",
        errors: result.error.issues.map(({ path, message }) => ({
          field: path.join("."),
          message,
        })),
      });
    }

    // Express 5 cung cấp req.query qua getter, nên lưu riêng dữ liệu đã kiểm tra.
    req.valid = { ...req.valid, [source]: result.data };
    next();
  };
}
