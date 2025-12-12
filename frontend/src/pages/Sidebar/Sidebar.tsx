import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faStar, faDownload, faFolderOpen, faHistory } from "@fortawesome/free-solid-svg-icons";

const Sidebar: React.FC = () => {
  const conversations = [
    { title: "Speak Any Language", time: "Jul" },
    { title: "Explore Philosophy", time: "Jul" },
    { title: "Code Problem Solver", time: "Jul" },
    { title: "Virtual Travel Buddy", time: "Jun" },
    { title: "Healthy Living Tips", time: "Jun" },
  ];

  return (
    <div className="flex-1 overflow-auto">
      <div className="px-4 py-3 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-md bg-gray-800 flex items-center justify-center text-gray-200">
              <FontAwesomeIcon icon={faStar} />
            </div>
            <div>
              <div className="text-sm font-semibold">Conversations</div>
              <div className="text-xs text-gray-400">Recent 30 days</div>
            </div>
          </div>
          <div className="text-xs text-gray-400">⋯</div>
        </div>

        <div className="bg-gray-800 rounded-xl divide-y divide-gray-700 overflow-hidden">
          {conversations.map((c, idx) => (
            <button
              key={idx}
              className="w-full text-left px-3 py-3 hover:bg-gray-700 flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-gray-300">
                <FontAwesomeIcon icon={faHistory} />
              </div>
              <div className="flex-1">
                <div className="text-sm">{c.title}</div>
                <div className="text-xs text-gray-400">{c.time}</div>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3">
          <button className="w-full flex items-center gap-2 px-3 py-2 rounded-md bg-gray-800 text-gray-100 hover:bg-gray-700">
            <FontAwesomeIcon icon={faFolderOpen} /> 
            <span className="text-sm">Documentation</span>
          </button>
          <button className="w-full flex items-center gap-2 px-3 py-2 rounded-md bg-gray-800 text-gray-100 hover:bg-gray-700">
            <FontAwesomeIcon icon={faDownload} /> 
            <span className="text-sm">Download</span>
          </button>
        </div>

        <div className="mt-auto pt-6 text-center text-xs text-gray-500">
          © 2025 ERA
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
