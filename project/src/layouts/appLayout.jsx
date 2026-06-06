// import React, { useState } from "react";
// // import Navbar from "../components/navbar.jsx";
// // import Sidebar from "../components/sidebar.jsx";

// const AppLayout = ({ children }) => {
// //   const [shrink, setShrink] = useState(false);

// //   const toggleSidebar = () => {
// //     setShrink(prev => !prev);
// //   };

//   return (
//     <>
//       {/* <Navbar shrink={shrink} onToggle={toggleSidebar} />
//       <Sidebar shrink={shrink} onToggle={toggleSidebar} /> */}

//       {/* Main Content */}
//       <div>
//         {children}
//       </div>
//     </>
//   );
// };

// export default AppLayout;


const AppLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* You can add Navbar, Sidebar, Footer here later */}
      <nav className="bg-white border-b shadow-sm px-6 py-4">
        <h1 className="text-xl font-semibold">My App</h1>
      </nav>
      
      <main className="p-6">
        {children}
      </main>
    </div>
  );
};

export default AppLayout;