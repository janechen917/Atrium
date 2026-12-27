import { NotebookText } from "lucide-react";
import { defineModule } from "@/core/module-types";
import { directories, manage, recentFolders, searchNotes, NotesError } from "./data";
import { Page } from "./pages";

export default defineModule({
  id: "notes",
  name: "Notes",
  icon: NotebookText,
  description: "按目录整理和阅读 Moments 笔记",
  Page,
  api: {
    GET(req, { user }) {
      const query = new URL(req.url).searchParams.get("q")?.trim();
      return Response.json(query ? searchNotes(user.id, query) : { folders: directories(user.id), recent: recentFolders(user.id) });
    },
    async POST(req, { user }) {
      const body = await req.json().catch(() => null);
      if (!body || typeof body !== "object") return Response.json({error:"无效的操作"}, {status:400});
      try {
        return Response.json(manage(user.id, body));
      } catch (error) {
        if (error instanceof NotesError) return Response.json({error:error.message}, {status:400});
        throw error;
      }
    },
  },
});
