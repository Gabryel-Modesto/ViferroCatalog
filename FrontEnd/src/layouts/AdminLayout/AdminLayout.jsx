import { Outlet } from "react-router-dom";

import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import Sidebar from "../../components/Sidebar/Sidebar";

import styles from "./AdminLayout.module.css";

function AdminLayout() {
  return (
    <div className={styles.layout}>
      <Header />

      <Sidebar variant="admin">
        <Outlet />
      </Sidebar>

      <Footer />
    </div>
  );
}

export default AdminLayout;
