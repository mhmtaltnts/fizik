import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";

// Interface for request with id parameter
interface RequestWithId extends Request {
  params: {
    id?: string;
    [key: string]: any;
  };
}

const validateObjectId = (
  req: RequestWithId,
  res: Response,
  next: NextFunction
): void => {
  const { id } = req.params;

  // Check if id exists
  if (!id) {
    res.status(400).json({
      success: false,
      message: "ID parameter is required",
    });
    return;
  }

  // Check if id is a valid MongoDB ObjectId
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({
      success: false,
      message: "Invalid ID format",
    });
    return;
  }

  next();
};

export default validateObjectId;
