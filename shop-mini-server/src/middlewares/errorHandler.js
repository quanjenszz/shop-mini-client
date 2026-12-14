const databaseErrors = {
  ER_NO_REFERENCED_ROW_2: [400, "Dữ liệu tham chiếu không tồn tại (ví dụ: sai categoryId)"],
  ER_ROW_IS_REFERENCED_2: [409, "Không xóa được vì dữ liệu đang được sử dụng (ví dụ: đã có đơn hàng)"],
  ER_DUP_ENTRY: [409, "Dữ liệu bị trùng"],
  ER_LOCK_DEADLOCK: [409, "Dữ liệu đang thay đổi, vui lòng thử lại"],
  ER_LOCK_WAIT_TIMEOUT: [409, "Dữ liệu đang thay đổi, vui lòng thử lại"],
};

export function notFound(req, res) {
  res.status(404).json({ message: `Không tìm thấy ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error);

  if (Object.hasOwn(databaseErrors, error.code)) {
    const [status, message] = databaseErrors[error.code];
    return res.status(status).json({ message });
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Nội dung JSON không hợp lệ" });
  }

  const reportedStatus = error.status;
  const status = Number.isInteger(reportedStatus) && reportedStatus >= 400 && reportedStatus < 600
    ? reportedStatus
    : 500;
  if (status >= 500) console.error(error);
  const message = status >= 500 ? "Lỗi máy chủ, vui lòng thử lại sau" : error.message;
  res.status(status).json({ message });
}
