export default function ProductTable({ products }) {

    return (

        <table className="w-full border-collapse">

            <thead>

                <tr className="bg-gray-200">

                    <th className="border p-2">ID</th>
                    <th className="border p-2">Product</th>
                    <th className="border p-2">Category</th>
                    <th className="border p-2">Purchase</th>
                    <th className="border p-2">Selling</th>
                    <th className="border p-2">Stock</th>
                    <th className="border p-2">Unit</th>
                    <th className="border p-2">Barcode</th>

                </tr>

            </thead>

            <tbody>

                {

                    products.length === 0 ?

                    (

                        <tr>

                            <td
                                colSpan="8"
                                className="text-center p-5"
                            >

                                No Products Found

                            </td>

                        </tr>

                    )

                    :

                    products.map(product => (

                        <tr key={product.id}>

                            <td className="border p-2">{product.id}</td>

                            <td className="border p-2">{product.name}</td>

                            <td className="border p-2">{product.category}</td>

                            <td className="border p-2">

                                ₹ {product.purchase_price}

                            </td>

                            <td className="border p-2">

                                ₹ {product.selling_price}

                            </td>

                            <td className="border p-2">

                                {product.stock}

                            </td>

                            <td className="border p-2">

                                {product.unit}

                            </td>

                            <td className="border p-2">

                                {product.barcode}

                            </td>

                        </tr>

                    ))

                }

            </tbody>

        </table>

    );

}