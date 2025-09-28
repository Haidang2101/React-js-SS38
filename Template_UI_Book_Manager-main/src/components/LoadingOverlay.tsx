// src/components/LoadingOverlay.tsx
import React from "react";
import { CircularProgress } from "@mui/material";

interface LoadingOverlayProps {
  open: boolean;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ open }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <CircularProgress size={60} thickness={4} />
    </div>
  );
};

export default LoadingOverlay;
