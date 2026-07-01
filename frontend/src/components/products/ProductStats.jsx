export default function ProductStats({products}) {

    const totalProducts = products.length;

    const totalStock = products.reduce(
        (sum,p)=>sum+Number(p.stock),
        0
    );

    const inventoryValue = products.reduce(
        (sum,p)=>sum+(Number(p.stock)*Number(p.purchase_price)),
        0
    );

    const lowStock = products.filter(
        p=>Number(p.stock)<20
    ).length;

    const cards = [

        {
            title:"Products",
            value:totalProducts
        },

        {
            title:"Total Stock",
            value:totalStock
        },

        {
            title:"Inventory Value",
            value:"₹ "+inventoryValue.toLocaleString()
        },

        {
            title:"Low Stock",
            value:lowStock
        }

    ];

    return(

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">

            {

                cards.map((card,index)=>(

                    <div
                        key={index}
                        className="bg-white rounded-xl shadow p-6 text-center hover:shadow-xl transition"
                    >

                        <h3 className="text-gray-500">

                            {card.title}

                        </h3>

                        <h1 className="text-3xl font-bold mt-2 text-blue-700">

                            {card.value}

                        </h1>

                    </div>

                ))

            }

        </div>

    );

}