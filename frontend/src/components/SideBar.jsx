
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { signOut } from "firebase/auth";

import {
  PanelLeft,
  SquarePen,
  Plus,
  MessageSquare,
  Crown,
  LogOut,
  LogIn,
  ChevronsUpDown,
  Loader2,
} from "lucide-react";

import { auth } from "../../utils/firebase";

import { getConversations } from "../features/getConversations";
import { createConversation } from "../features/createConversation";
import logOut from "../features/logOut";

import {
  addConversation,
  setConversations,
  setSelectedConversation,
} from "../redux/converstationSlice";

import { clearUserData } from "../redux/userSlice";

function SideBar({ onLoginClick }) {
  const dispatch = useDispatch();

  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [creatingChat, setCreatingChat] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const { conversations = [], selectedConversation } = useSelector(
    (state) => state.conversation
  );

  const { userData } = useSelector((state) => state.user);

  const isLoggedIn = Boolean(userData);

  const displayName = userData?.name || "Guest User";
  const email = userData?.email || "Sign in to your account";
  const avatar = userData?.avatar;

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  // Fetch conversations only for logged-in users
  useEffect(() => {
    let cancelled = false;

    const fetchConversations = async () => {
      if (!isLoggedIn) {
        dispatch(setConversations([]));
        dispatch(setSelectedConversation(null));
        return;
      }

      try {
        const data = await getConversations();

        if (!cancelled) {
          dispatch(setConversations(Array.isArray(data) ? data : []));
        }
      } catch (error) {
        console.error("Fetch conversations error:", error);
      }
    };

    fetchConversations();

    return () => {
      cancelled = true;
    };
  }, [dispatch, isLoggedIn]);

  // Open login modal
  const handleLogin = () => {
    if (isLoggedIn) return;

    setLogoutError("");
    onLoginClick?.();
  };

  // Create New Conversation
  const handleCreateConversation = async () => {
    if (!isLoggedIn || creatingChat) return;

    try {
      setCreatingChat(true);

      const data = await createConversation();

      if (!data || !data._id) return;

      dispatch(addConversation(data));
      dispatch(setSelectedConversation(data));
    } catch (error) {
      console.error("Create conversation error:", error);
    } finally {
      setCreatingChat(false);
    }
  };

  // Select Conversation
  const handleSelectConversation = (conversation) => {
    if (!isLoggedIn) return;

    dispatch(setSelectedConversation(conversation));
  };

  // Logout
  const handleLogout = async () => {
    if (!isLoggedIn || loggingOut) return;

    try {
      setLoggingOut(true);
      setLogoutError("");

      // Clear backend session and cookie
      await logOut();

      // Clear Firebase authentication
      await signOut(auth);

      // Clear Redux user data
      dispatch(clearUserData());

      // Clear conversation data
      dispatch(setConversations([]));
      dispatch(setSelectedConversation(null));

    } catch (error) {
      console.error("Logout error:", error);

      setLogoutError(
        error.response?.data?.message ||
          error.message ||
          "Unable to logout. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-40
        flex h-screen shrink-0 flex-col
        border-r border-white/[0.06]
        bg-[#0d0f14]
        transition-all duration-300 ease-in-out
        lg:static
        ${collapsed ? "w-[76px]" : "w-[270px]"}
      `}
    >
      {/* HEADER */}
      <div
        className="
          flex h-[60px] shrink-0 items-center
          gap-2.5 border-b border-white/[0.06] px-4
        "
      >
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label="Toggle sidebar"
          className="
            flex h-8 w-8 shrink-0 items-center justify-center
            rounded-lg text-slate-500
            transition hover:bg-white/[0.06]
            hover:text-white
          "
        >
          <PanelLeft size={17} />
        </button>

        {!collapsed && (
          <>
            <span
              className="
                flex-1 truncate text-[16px]
                font-semibold tracking-tight text-slate-100
              "
            >
              CortexAI
            </span>

            <span
              className="
                rounded-full border border-indigo-500/20
                bg-indigo-500/10 px-2 py-0.5
                text-[10px] font-medium uppercase
                text-indigo-400
              "
            >
              Free
            </span>

            <button
              type="button"
              onClick={handleCreateConversation}
              disabled={!isLoggedIn || creatingChat}
              title="New chat"
              className="
                flex h-8 w-8 items-center justify-center
                rounded-lg text-slate-500
                transition hover:bg-white/[0.06]
                hover:text-white disabled:opacity-40
              "
            >
              <SquarePen size={16} />
            </button>
          </>
        )}
      </div>

      {/* NEW CHAT BUTTON */}
      <div className="px-4 pb-1 pt-4">
        <button
          type="button"
          onClick={handleCreateConversation}
          disabled={!isLoggedIn || creatingChat}
          title={collapsed ? "New Chat" : ""}
          className={`
            group flex w-full items-center
            justify-center gap-2 rounded-xl
            border border-white/[0.08]
            bg-gradient-to-r from-indigo-500 to-violet-700
            px-4 py-[11px]
            text-sm font-semibold text-white
            shadow-lg shadow-indigo-950/20
            transition duration-200
            hover:from-indigo-400 hover:to-violet-600
            active:scale-[0.98]
            disabled:cursor-not-allowed disabled:opacity-50
            ${collapsed ? "px-0" : ""}
          `}
        >
          {creatingChat ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Plus
              size={17}
              className="shrink-0 transition-transform group-hover:rotate-90"
            />
          )}

          {!collapsed && <span>New Chat</span>}
        </button>
      </div>

      {/* CONVERSATIONS */}
      <div
        className="
          flex-1 overflow-y-auto overflow-x-hidden
          px-2.5 py-4
          [scrollbar-width:none]
          [&::-webkit-scrollbar]:hidden
        "
      >
        {!collapsed && (
          <>
            <div className="px-2.5 pb-3 pt-2">
              <p
                className="
                  text-[10px] font-semibold uppercase
                  tracking-[0.14em] text-slate-600
                "
              >
                Recents
              </p>
            </div>

            {!isLoggedIn ? (
              <p className="px-3 py-3 text-xs text-slate-600">
                Sign in to see your conversations
              </p>
            ) : conversations.length === 0 ? (
              <p className="px-3 py-3 text-xs text-slate-600">
                No recent conversations
              </p>
            ) : (
              <div className="space-y-1">
                {conversations.map((conv, index) => {
                  const isActive =
                    selectedConversation?._id === conv?._id;

                  return (
                    <button
                      type="button"
                      key={conv?._id || index}
                      onClick={() => handleSelectConversation(conv)}
                      title={conv?.title || "New Chat"}
                      className={`
                        group flex w-full items-center
                        gap-2.5 rounded-[10px]
                        border px-3 py-2.5
                        text-left transition-all duration-150
                        ${
                          isActive
                            ? `
                              border-indigo-500/[0.18]
                              bg-indigo-500/10
                              text-indigo-300
                            `
                            : `
                              border-transparent
                              bg-transparent text-slate-400
                              hover:bg-white/[0.04]
                              hover:text-slate-200
                            `
                        }
                      `}
                    >
                      <span
                        className={`
                          flex h-7 w-7 shrink-0
                          items-center justify-center
                          rounded-lg
                          ${
                            isActive
                              ? "bg-indigo-500/10 text-indigo-400"
                              : "bg-white/[0.04] text-slate-500"
                          }
                        `}
                      >
                        <MessageSquare size={14} />
                      </span>

                      <span
                        className="
                          flex-1 truncate text-[12.5px]
                          font-medium
                        "
                      >
                        {conv?.title || "New Chat"}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* COLLAPSED CONVERSATION ICONS */}
        {collapsed &&
          isLoggedIn &&
          conversations.map((conv, index) => (
            <button
              type="button"
              key={conv?._id || index}
              title={conv?.title || "New Chat"}
              onClick={() => handleSelectConversation(conv)}
              className={`
                mb-1 flex h-10 w-full
                items-center justify-center rounded-lg
                transition
                ${
                  selectedConversation?._id === conv?._id
                    ? "bg-indigo-500/10 text-indigo-400"
                    : "text-slate-500 hover:bg-white/[0.05] hover:text-white"
                }
              `}
            >
              <MessageSquare size={16} />
            </button>
          ))}
      </div>

      {/* FOOTER */}
      <div
        className="
          shrink-0 border-t border-white/[0.06]
          p-3
        "
      >
        {/* PROFILE */}
        <button
          type="button"
          onClick={!isLoggedIn ? handleLogin : undefined}
          disabled={isLoggedIn}
          title={collapsed ? displayName : ""}
          className={`
            flex w-full items-center gap-3
            rounded-xl px-2 py-2 text-left
            transition
            ${
              !isLoggedIn
                ? "cursor-pointer hover:bg-white/[0.04]"
                : "cursor-default"
            }
            ${collapsed ? "justify-center px-0" : ""}
          `}
        >
          {/* AVATAR */}
          <div
            className="
              flex h-9 w-9 shrink-0
              items-center justify-center
              overflow-hidden rounded-full
              border border-indigo-500/20
              bg-indigo-500/10 text-indigo-400
            "
          >
            {avatar ? (
              <img
                src={avatar}
                alt={displayName}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xs font-semibold">
                {initials || "G"}
              </span>
            )}
          </div>

          {/* USER DETAILS */}
          {!collapsed && (
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span
                className="
                  truncate text-[12.5px]
                  font-semibold text-slate-200
                "
              >
                {displayName}
              </span>

              <span
                className="
                  truncate text-[10.5px] text-slate-500
                "
              >
                {email}
              </span>
            </div>
          )}

          {!collapsed && (
            <ChevronsUpDown
              size={15}
              className="shrink-0 text-slate-500"
            />
          )}
        </button>

        {/* FREE PLAN AND LOGIN / LOGOUT */}
        {!collapsed && (
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled
              title="Current plan: Free"
              className="
                flex items-center justify-center
                gap-1.5 rounded-lg
                border border-amber-500/15
                bg-amber-500/[0.06]
                px-2 py-2.5
                text-[11px] font-semibold
                text-amber-400 cursor-default
              "
            >
              <Crown size={14} />
              Free Plan
            </button>

            {isLoggedIn ? (
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="
                  flex items-center justify-center
                  gap-1.5 rounded-lg
                  border border-rose-500/15
                  bg-rose-500/[0.05]
                  px-2 py-2.5
                  text-[11px] font-semibold
                  text-rose-400
                  transition hover:bg-rose-500/10
                  disabled:cursor-not-allowed
                  disabled:opacity-40
                "
              >
                {loggingOut ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <LogOut size={14} />
                )}

                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLogin}
                className="
                  flex items-center justify-center
                  gap-1.5 rounded-lg
                  border border-indigo-500/20
                  bg-indigo-500/[0.08]
                  px-2 py-2.5
                  text-[11px] font-semibold
                  text-indigo-400
                  transition hover:bg-indigo-500/15
                "
              >
                <LogIn size={14} />
                Login
              </button>
            )}
          </div>
        )}

        {/* COLLAPSED LOGIN / LOGOUT */}
        {collapsed && (
          <button
            type="button"
            onClick={isLoggedIn ? handleLogout : handleLogin}
            disabled={loggingOut}
            title={isLoggedIn ? "Logout" : "Login"}
            className={`
              mt-2 flex h-9 w-full
              items-center justify-center
              rounded-lg transition
              ${
                isLoggedIn
                  ? "text-rose-400 hover:bg-rose-500/10"
                  : "text-indigo-400 hover:bg-indigo-500/10"
              }
              disabled:opacity-40
            `}
          >
            {loggingOut ? (
              <Loader2 size={16} className="animate-spin" />
            ) : isLoggedIn ? (
              <LogOut size={16} />
            ) : (
              <LogIn size={16} />
            )}
          </button>
        )}

        {/* LOGOUT ERROR */}
        {logoutError && (
          <p className="mt-2 px-1 text-[10px] text-red-400">
            {logoutError}
          </p>
        )}
      </div>
    </aside>
  );
}

export default SideBar;
