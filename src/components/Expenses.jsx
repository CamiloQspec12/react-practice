import { useEffect, useState } from "react"
import ExpenseCard from "./ExpenseCard"
import { useNavigate } from "react-router-dom"
import ExpenseForm from "./ExpenseForm"

function Expenses() {

    const [ data, setData ] = useState([])
    const [ loading, setLoading ] = useState(true)
    const [ error, setError ] = useState('')
    const [ categories, setCategories ] = useState([])


    const navigate = useNavigate()

    useEffect(() => {

    getData()

    }, [])



    
    async function getData(){
        try{
            const storage = localStorage.getItem('token')
            const res = await fetch('https://expensescontrol-backend.onrender.com/api/expenses', {
                headers: { Authorization: `Bearer ${storage}` }
            })
            const resCat = await fetch('https://expensescontrol-backend.onrender.com/api/categories', {
                headers: { Authorization: `Bearer ${storage}` }
            })


            if(!res.ok){
                if(res.status == 401){
                    navigate('/login')
                    localStorage.removeItem('token')
                }
                throw new Error('Error al conectar con el servidor...')
            }
        
            const jsonCat = await resCat.json()
            const json = await res.json()
            setData(json)
            setCategories(jsonCat)

        } catch(e){
            setError(e.message)
        }
        finally{
            setLoading(false)            
        }
    }


    async function handleAction (newExpense){
        try {
            const token = localStorage.getItem('token')
            const res = await fetch('https://expensescontrol-backend.onrender.com/api/expenses', {method: 'POST', headers: {'Content-Type' : 'application/json', Authorization: `Bearer ${token}`}, body: JSON.stringify(newExpense)} )

            if(!res.ok){
                if(res.status === 401){
                    navigate('/login')
                    localStorage.removeItem('token')
                    return
                }
                throw new Error('Error al conectar con el servidor...')
            } 
            
            setLoading(true)
            await getData()
            return true 

        } catch(e){
            console.log(e.message)
            return false
        }
    }



    return (
        <>

        <ExpenseForm categories={categories} onAdd={handleAction} />

        { loading ? <p>Cargando....</p> : error ? <p>{error}</p> : data.map( e => (
            <ExpenseCard key={e.id} itemId={e.id} type={e.type} value={e.value} category={e.category?.name} />
        )) }
        </>
    )
}


export default Expenses