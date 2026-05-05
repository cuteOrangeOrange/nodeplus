import request from "@/utils/request";
import type { FileRecord, PaginatedResponse } from "@/types";

export const uploadApi = {
  uploadSingle: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return request.post<FileRecord, FileRecord>("/upload/single", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  uploadMultiple: (files: File[]) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    return request.post<FileRecord[], FileRecord[]>(
      "/upload/multiple",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
  },

  getList: (page: number, pageSize: number) =>
    request.get<PaginatedResponse<FileRecord>, PaginatedResponse<FileRecord>>(
      "/upload",
      {
        params: { page, pageSize },
      },
    ),

  remove: (id: number) =>
    request.delete<{ id: number }, { id: number }>(`/upload/${id}`),
};
