import React from "react";
import logo from "./assets/ERA.png"; // add your logo at src/assets/logo.png
import Chat from "./pages/Chat/Chat";
import Sidebar from "./pages/Sidebar/Sidebar";

const App: React.FC = () => {
  return (
    <div className="min-h-screen flex bg-gray-100 text-gray-900">
      {/* Sidebar */}
      <aside className="w-72 bg-gray-900 text-gray-100 flex flex-col">
        <div className="flex items-center px-4 py-5 border-b border-gray-800 h-24">
          <img src={logo} alt="Logo" className="w-auto  h-full rounded-md object-cover" />
          <div>
            <div className="text-lg font-semibold">ERA AI</div>
            <div className="text-xs text-gray-400">v1.0</div>
          </div>
        </div>

        <Sidebar />
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6">
        <div className="max-w-5xl mx-auto">
   

          <div className="bg-white shadow-md rounded-2xl overflow-hidden">
            {/* page content */}
            <Chat />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
