import { Plus } from "lucide-react";

export default function Products(){

return(

<div>

<div className="flex justify-between items-center">

<h1 className="text-3xl font-bold">

Products

</h1>

<button
className="bg-blue-600 text-white px-5 py-3 rounded-lg flex items-center gap-2 hover:bg-blue-700"
>

<Plus size={18}/>

Add Product

</button>

</div>

<input

placeholder="Search Product..."

className="border rounded-lg p-3 mt-8 w-96"

/>

<div className="bg-white rounded-xl shadow mt-8">

<table className="w-full">

<thead>

<tr className="border-b">

<th className="text-left p-4">

Product

</th>

<th>

Category

</th>

<th>

Price

</th>

<th>

Stock

</th>

<th>

Action

</th>

</tr>

</thead>

<tbody>

<tr>

<td className="p-4">

Rice

</td>

<td>

Grains

</td>

<td>

₹50

</td>

<td>

100

</td>

<td>

Edit Delete

</td>

</tr>

<tr>

<td className="p-4">

Sugar

</td>

<td>

Grocery

</td>

<td>

₹45

</td>

<td>

80

</td>

<td>

Edit Delete

</td>

</tr>

</tbody>

</table>

</div>

</div>

)

}