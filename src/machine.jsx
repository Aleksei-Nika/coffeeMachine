import React, { useState, useEffect } from "react";
import './style.css';

const initState = {water: 100, beans: 200, milk: 1000, isBrewing: false, message: null};
const COFFEE_RECIPE = {espresso: {water: 200, beans: 20},
                        latte: {water: 200, beans: 20, milk: 150}};


export function Coffee(){

    const [stateWater, setWater] = useState(initState.water);
    const [stateBeans, setBeans] = useState(initState.beans);
    const [stateMilk, setMilk] = useState(initState.milk);
    const [stateCoffeeType, setCoffeType] = useState('espresso');
    const [stateStatus, setStatus] = useState('idle');

    const [stateMessage, setMessage] = useState; //для отображения сообщений (вне ТЗ)

    const resourceMap = {water: stateWater,
        beans: stateBeans,
        milk: stateMilk};

    function startBrewing(recipe){
        const message = [];
        Object.entries(recipe).forEach(([ingredient, value]) => {
            if (resourceMap[ingredient] < value) {
                message.push(`${ingredient}`);
            }
        });
        if (message.length > 0){
            setMessage(message.join(', '));
            setStatus('error');
            return false;
        }
        setStatus('brewing');
        return true;
    }

    useEffect(() => {
        switch(stateCoffeeType){
            
        }
    }, [stateCoffeeType]);

    useEffect(() => {
        switch(stateStatus){
            case 'ready':
                const timer = setTimeout(() => {
                    setStatus('idle');
                }, 5000);
                return () => clearTimeout(timer); 
            case 'brewing':
                const timer = setTimeout(() => {
                    setStatus('ready');
                }, 3000);
                return () => clearTimeout(timer);
            case 'error':
                console.log(stateMessage);
            default:
                return;
        }
    }, [stateStatus]);



    return(
        <>
            <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden'}}>
                <div className='contener-progressbar'>
                    <div className='display-progressbar' style={{width: `${state.water/initState.water*100}%`, transition: 'width 2.0s ease-in-out 0.5s'}}>
                        Вода: {state.water}
                    </div>
                </div>
                <div className='contener-progressbar'>
                    <div className='display-progressbar' style={{width: `${state.beans/initState.beans*100}%`, transition: 'width 0.5s ease-in-out'}}>
                        Зерна: {state.beans}
                    </div>
                </div>
                <div className="display-text">
                {state.message ? state.message : 'Готов к приготовлению кофе'} 
                </div>
                <div>
                    <button
                        onClick={() => {dispatch({type: 'START_BREWING', water: COFFEE_RECIPE.water, beans: COFFEE_RECIPE.beans})}}>
                        Приготовить кофе
                    </button>
                    <button onClick={() => {dispatch({type: 'ADD_WATER'})}}>
                        Добавить воду
                    </button>
                    <button onClick={() => {dispatch({type: 'ADD_BEANS'})}}>
                        Добавить зерна
                    </button>
                </div>
            </div>
        </>
    );
};