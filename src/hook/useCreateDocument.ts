import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiClient } from "../lib/apiClient";
import type { DocumentSummary } from "../types";

export function useCreateDocument() {
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);

  const createDocument = async () => {
    setCreating(true);
    try {
      const doc = await apiClient.post<DocumentSummary & { roomId: string }>(
        "/api/documents",
        {
          title: "Untitled document",
        },
      );
      navigate(`/editor/${doc.roomId}`);
    } finally {
      setCreating(false);
    }
  };

  return { createDocument, creating };
}
