import MetricCard from "../components/MetricCard";

export default function Dashboard(){

return(

<div>

<h1 className="text-3xl font-bold">

Dashboard

</h1>

<div className="grid grid-cols-4 gap-6 mt-8">

<MetricCard
title="Today's Sales"
value="₹0"
/>

<MetricCard
title="Orders"
value="0"
color="bg-green-500"
/>

<MetricCard
title="Customers"
value="0"
color="bg-orange-500"
/>

<MetricCard
title="Products"
value="0"
color="bg-purple-500"
/>

</div>

</div>

)

}