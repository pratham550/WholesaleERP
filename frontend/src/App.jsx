import { Routes, Route } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Customers from "./pages/Customers";

function ComingSoon({ title }) {
    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold">
                {title}
            </h1>
        </div>
    );
}

function App() {

    return (

        <Routes>

            <Route element={<AppLayout />}>

                <Route
                    path="/"
                    element={<Dashboard />}
                />

                <Route
                    path="/products"
                    element={<Products />}
                />

                <Route
                    path="/customers"
                    element={<Customers />}
                />

                <Route
                    path="/orders"
                    element={<ComingSoon title="Orders" />}
                />

                <Route
                    path="/inventory"
                    element={<ComingSoon title="Inventory" />}
                />

                <Route
                    path="/reports"
                    element={<ComingSoon title="Reports" />}
                />

                <Route
                    path="/settings"
                    element={<ComingSoon title="Settings" />}
                />

            </Route>

        </Routes>

    );

}

export default App;