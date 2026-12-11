
import { Outlet } from "react-router-dom";

import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import Sidebar from "../../components/Sidebar/Sidebar";

import styles from "./MainLayout.module.css";

function MainLayout() {
  return (
    <div className={styles.layout}>
      <Header />

      <Sidebar variant="client" footer={<Footer />}>
        <Outlet />
      </Sidebar>
    </div>
  );
}

export default MainLayout;
