import { Provider } from "react-redux";
import { Toaster } from "react-hot-toast";
import AppRouter from "./routes/AppRouter";
import { store } from "./store";
import ErrorBoundary from "./components/common/ErrorBoundary";

function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <div className="App">
          <AppRouter />
          <Toaster />
        </div>
      </Provider>
    </ErrorBoundary>
  );
}

export default App;
