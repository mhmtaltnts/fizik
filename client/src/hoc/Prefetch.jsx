import { store } from "../store/index";
//import { notesApiSlice } from "../store/api/topicApiSlice";
import { usersApiSlice } from "../features/users/data/userApiSlice";
import { useEffect } from "react";
import { Outlet } from "react-router-dom";

const Prefetch = () => {
  useEffect(() => {
    store
      .dispatch
      //notesApiSlice.util.prefetch("getNotes", "notesList", { force: true }),
      ();
    store
      .dispatch
      //notesApiSlice.util.prefetch("getRapor", "raporList", { force: true }),
      ();
    store.dispatch(
      usersApiSlice.util.prefetch("getUsers", "usersList", { force: true }),
    );
  }, []);

  return <Outlet />;
};
export default Prefetch;
