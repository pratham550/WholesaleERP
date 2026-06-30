import { TrendingUp } from "lucide-react";

export default function MetricCard({
    title,
    value,
    color = "bg-blue-500"
}) {

    return (

        <div className="bg-white rounded-xl shadow p-6">

            <div className="flex justify-between">

                <div>

                    <p className="text-gray-500">

                        {title}

                    </p>

                    <h2 className="text-3xl font-bold mt-3">

                        {value}

                    </h2>

                </div>

                <div
                    className={`${color} h-12 w-12 rounded-xl flex items-center justify-center text-white`}
                >

                    <TrendingUp/>

                </div>

            </div>

        </div>

    );

}