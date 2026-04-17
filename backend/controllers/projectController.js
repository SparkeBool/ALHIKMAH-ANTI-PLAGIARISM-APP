import Project from "../models/Project.js";
import PlagiarismCheck from "../models/PlagiarismCheck.js";
import { calculateSimilarityStatus } from "../utils/helpers.js";

export const uploadProject = async (req, res, next) => {
  try {
    const {
      projectId,
      projectTitle,
      studentName,
      registrationNumber,
      supervisorName,
      degreeType,
      abstract,
      chapter1,
      chapter2,
      chapter3,
    } = req.body;

    if (!projectTitle) {
      return res.status(400).json({
        success: false,
        error: "Project title is required",
      });
    }

    // Handle updating existing project with files
    if (projectId) {
      const existingProject = await Project.findById(projectId);
      if (!existingProject) {
        return res.status(404).json({
          success: false,
          error: "Project not found",
        });
      }

      // Update the project with new file information
      if (abstract) {
        existingProject.abstract = {
          fileName: abstract.filename,
          fileSize: abstract.size,
          uploadedAt: new Date(),
        };
      }

      if (chapter1) {
        existingProject.chapters.chapter1 = {
          fileName: chapter1.filename,
          fileSize: chapter1.size,
          uploadedAt: new Date(),
        };
      }

      if (chapter2) {
        existingProject.chapters.chapter2 = {
          fileName: chapter2.filename,
          fileSize: chapter2.size,
          uploadedAt: new Date(),
        };
      }

      if (chapter3) {
        existingProject.chapters.chapter3 = {
          fileName: chapter3.filename,
          fileSize: chapter3.size,
          uploadedAt: new Date(),
        };
      }

      // Update status to submitted when files are uploaded
      existingProject.status = "submitted";
      await existingProject.save();

      return res.status(200).json({
        success: true,
        message: "Project files uploaded successfully",
        project: existingProject,
      });
    }

    // Handle creating new project
    // Check if project title already exists
    const existingProject = await Project.findOne({ projectTitle });
    if (existingProject) {
      return res.status(400).json({
        success: false,
        error: "This project title already exists in the system",
      });
    }

    const project = await Project.create({
      user: req.user.userId,
      projectTitle,
      studentName: studentName || undefined,
      registrationNumber: registrationNumber || undefined,
      supervisorName: supervisorName || undefined,
      degreeType: degreeType || undefined,
      abstract: abstract
        ? {
            fileName: abstract.filename,
            fileSize: abstract.size,
            uploadedAt: new Date(),
          }
        : null,
      chapters: {
        chapter1: chapter1
          ? {
              fileName: chapter1.filename,
              fileSize: chapter1.size,
              uploadedAt: new Date(),
            }
          : null,
        chapter2: chapter2
          ? {
              fileName: chapter2.filename,
              fileSize: chapter2.size,
              uploadedAt: new Date(),
            }
          : null,
        chapter3: chapter3
          ? {
              fileName: chapter3.filename,
              fileSize: chapter3.size,
              uploadedAt: new Date(),
            }
          : null,
      },
      status: abstract ? "submitted" : "draft",
    });

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    next(error);
  }
};

export const getProjects = async (req, res, next) => {
  try {
    // Return ALL projects (global - not filtered by user)
    const projects = await Project.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    next(error);
  }
};

export const getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        error: "Project not found",
      });
    }

    // All users can access any project (global access)
    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    next(error);
  }
};

export const submitProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        error: "Project not found",
      });
    }

    // All users can submit any project (global access)
    project.status = "submitted";
    project.submissionDate = new Date();
    await project.save();

    res.status(200).json({
      success: true,
      message: "Project submitted successfully",
      project,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        error: "Project not found",
      });
    }

    // All users can delete any project (global access)
    await Project.deleteOne({ _id: req.params.id });

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const searchProjects = async (req, res, next) => {
  try {
    const { title } = req.query;

    if (!title || title.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: "Search title is required",
      });
    }

    // Search for project by title (case-insensitive)
    const project = await Project.findOne({
      projectTitle: new RegExp(title, "i"),
    }).select(
      "projectTitle studentName registrationNumber supervisorName degreeType status createdAt user",
    );

    if (!project) {
      return res.status(200).json({
        success: true,
        found: false,
        message: "Project not found in database. You can proceed to create it.",
      });
    }

    res.status(200).json({
      success: true,
      found: true,
      message: "Project already exists in the system",
      project,
    });
  } catch (error) {
    next(error);
  }
};
