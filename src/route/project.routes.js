import { Router } from "express";
import{verifyJWT} from "../middleware/auth.middleware.js";
import{validate} from "../middleware/validation.middleware.js";


import{
    getProjects,
    createProject,
    getProjectById,
    updateProject,
    deleteProject,
    addMemberToProject,
} from "../controllers/project.controller.js";
import { createProjectValidator,updateProjectValidator,addMemberToProjectValidator } from "../validator/index.js";
import { validateMember } from "../middleware/auth.middleware.js";





const router=Router();
router.use(verifyJWT);


router.route("/").get(getProjects).post(createProjectValidator(),validate,createProject);
router.route("/:projectId")
.get(projectIdValidator(),validate,getProjectById),validateMember(["admin","member"])
.put(updateIdValidator(),validate,validateMember(["admin"]),updateProjectValidator,validate,updateProject)
.delete(projectIdValidator(),validate,validateMember(["admin"]),deleteProject);

router.post("/:projectId/members",addMemberToProjectValidator(),validate,validateMember(["admin"]),addMemberToProject);
export default router;
