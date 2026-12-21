
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  PanelLeft,
  SquarePen,
  Plus,
} from "lucide-react";

import { getConversations } from "../features/getConversations";

import {
  addConversation,
  setConversations,
} from "../redux/converstationSlice";

import { createConversation } from "../features/createConversation";

function SideBar() {
  const [collapsed, setCollapsed] = useState(false);

  const dispatch = useDispatch();

  const {
    conversations,
    selectedConversation,
  } = useSelector((state) => state.conversation);

  // Fetch conversations
  useEffect(() => {
    const getConv = async () => {
      const data = await getConversations();
      dispatch(setConversations(data));
    };

    getConv();
  }, [dispatch]);

  // Create new conversation
  const handleCreateConversation = async () => {
    const data = await createConversation();
    dispatch(addConversation(data));
  };

  return (
    <aside
      className={`
        fixed lg:static inset-y-0 left-0 z-50
        flex h-screen shrink-0 flex-col
        border-r border-white/[0.06]
        bg-[#0d0f14]
        transition-all duration-300 ease-in-out
        ${collapsed ? "w-[76px]" : "w-[270px]"}
      `}
    >
      {/* ================= HEADER ================= */}

      <div className="flex h-[60px] shrink-0 items-center gap-2.5 border-b border-white/[0.06] px-4">

        {/* Collapse Sidebar */}
        <button
          type="button"
          aria-label="Toggle sidebar"
          onClick={() => setCollapsed(!collapsed)}
          className="
            flex h-8 w-8 shrink-0
            items-center justify-center
            rounded-lg border border-transparent
            bg-transparent text-slate-500
            cursor-pointer
            transition-all duration-200
            hover:bg-white/[0.06]
            hover:text-slate-200
            active:scale-95
          "
        >
          <PanelLeft size={17} strokeWidth={1.7} />
        </button>

        {/* Brand Name */}
        {!collapsed && (
          <span className="flex-1 truncate text-[16px] font-semibold tracking-tight text-slate-100">
            CortexAI
          </span>
        )}

        {/* Plan Badge */}
        {!collapsed && (
          <span className="
            rounded-full
            border border-indigo-500/20
            bg-indigo-500/10
            px-2 py-0.5
            text-[10px] font-medium
            tracking-wide text-indigo-400
          ">
            FREE
          </span>
        )}

        {/* Header New Chat Icon */}
        {!collapsed && (
          <button
            type="button"
            aria-label="New chat"
            onClick={handleCreateConversation}
            className="
              flex h-8 w-8 shrink-0
              items-center justify-center
              rounded-lg border border-transparent
              bg-transparent text-slate-500
              cursor-pointer
              transition-all duration-200
              hover:bg-white/[0.06]
              hover:text-slate-200
              active:scale-95
            "
          >
            <SquarePen size={16} strokeWidth={1.7} />
          </button>
        )}
      </div>

      {/* ================= NEW CHAT BUTTON ================= */}

      <div className="px-4 pt-4 pb-1">

        <button
          type="button"
          onClick={handleCreateConversation}
          aria-label="Create new chat"
          title={collapsed ? "New Chat" : ""}
          className={`
            group flex w-full
            items-center justify-center gap-2
            rounded-xl
            border border-white/[0.08]
            bg-gradient-to-r from-indigo-500 to-violet-700
            px-4 py-[10px]
            text-sm font-medium text-white
            shadow-lg shadow-indigo-950/20
            cursor-pointer
            transition-all duration-200 ease-in-out
            hover:from-indigo-400 hover:to-violet-600
            hover:shadow-lg hover:shadow-indigo-500/20
            active:scale-[0.98]
            ${collapsed ? "px-0" : ""}
          `}
        >
          <Plus
            size={16}
            strokeWidth={2.2}
            className="
              shrink-0
              transition-transform duration-200
              group-hover:rotate-90
            "
          />

          {!collapsed && <span>New Chat</span>}
        </button>
      </div>

      {/* ================= SIDEBAR CONTENT ================= */}

      <div className="
        flex-1 overflow-y-auto overflow-x-hidden
        px-2.5 py-4
        [scrollbar-width:none]
        [&::-webkit-scrollbar]:hidden
      ">

        {/* Recent Conversations Heading */}
        {!collapsed && (
          <div className="px-2.5 pt-2 pb-3">

            <p className="
              text-[10.5px]
              font-semibold uppercase
              tracking-[0.12em]
              text-slate-600
            ">
              {conversations.length === 0
                ? "No Recent Conversations"
                : "Recents"}
            </p>

          </div>
        )}

        {/* Conversations List */}
        {!collapsed && (
          <div className="space-y-0.5">

            {conversations.map((conv, i) => {

              const isActive =
                selectedConversation?._id === conv?._id;

              return (
                <div
                  key={conv._id || i}
                  title={conv.title || "New Conversation"}
                  className={`
                    group flex w-full
                    items-center gap-2.5
                    rounded-[10px]
                    border px-3 py-2.5
                    text-left
                    cursor-pointer
                    transition-all duration-150

                    ${
                      isActive
                        ? `
                          bg-indigo-500/10
                          border-indigo-500/[0.18]
                          text-indigo-300
                        `
                        : `
                          bg-transparent
                          border-transparent
                          text-slate-400
                          hover:bg-white/[0.04]
                          hover:text-slate-200
                        `
                    }
                  `}
                >

                  {/* Conversation Title */}
                  <span className="
                    flex-1 truncate
                    text-[12.5px]
                    font-medium
                  ">
                    {conv.title || "New Conversation"}
                  </span>

                </div>
              );
            })}

          </div>
        )}

      </div>

      {/* ================= SIDEBAR FOOTER ================= */}

      <div className="
        shrink-0
        border-t border-white/[0.06]
        p-3
      ">

        <button
          type="button"
          title={collapsed ? "My Account" : ""}
          className={`
            flex w-full
            items-center gap-3
            rounded-lg
            px-3 py-2.5
            text-sm text-slate-400
            cursor-pointer
            transition-all duration-200
            hover:bg-white/[0.05]
            hover:text-slate-200
            active:scale-[0.99]

            ${collapsed ? "justify-center px-0" : ""}
          `}
        >

          {/* Account Avatar */}
          <span className="
            flex h-8 w-8 shrink-0
            items-center justify-center
            rounded-full
            bg-indigo-500/10
            text-indigo-400
          ">
            <span className="text-xs font-semibold">
              AI
            </span>
          </span>

          {!collapsed && (
            <span className="font-medium">
              My Account
            </span>
          )}

        </button>

      </div>

    </aside>
  );
}

export default SideBar;
