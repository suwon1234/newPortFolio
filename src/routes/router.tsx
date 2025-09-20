import React from "react";
import { RouteObject } from "react-router-dom";
import MainPageContainer from "../pages/MainPageContainer.tsx";
import { createBrowserRouter} from 'react-router-dom'
import Intro from "../features/purgo/Intro.tsx";
import ShowU from "../features/showu/ShowU.tsx";
import ReUsePage from "../features/reuse/ReUse.tsx";
import BanditPage from "../features/bandit/BandIt.tsx";
import NouvellePage from "../features/movie/Moive.tsx";





const routes : RouteObject[]=[
  {
    path: "/",
    element: <MainPageContainer />,
    index: true,
  },
  {
    path: "/purgo",
    element: <Intro active preset="ocean" />, // 기본 preset 값
  },
  {
    path: "/showu",
    element: <ShowU/>,
  },
  {
    path: "/reuse",
    element : <ReUsePage/>
  },
    {
    path: "/bandit",
    element : <BanditPage/>
  },
      {
    path: "/movie",
    element : <NouvellePage/>
  }
];





const router = createBrowserRouter(routes);

export default router;