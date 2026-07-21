import React, { useState, useEffect } from "react";
import './style.css';

const initState = {water: 100, beans: 200, milk: 1000, isBrewing: false, message: null};
const COFFEE_RECIPE = {espresso: {water: 20, beans: 20},
                        latte: {water: 10, beans: 20, milk: 150}};


export function Coffee(){

    const [stateWater, setWater] = useState(initState.water);
    const [stateBeans, setBeans] = useState(initState.beans);
    const [stateMilk, setMilk] = useState(initState.milk);
    const [stateCoffeeType, setCoffeType] = useState('espresso');
    const [stateStatus, setStatus] = useState('idle');

    const [stateMessage, setMessage] = useState(); //для отображения сообщений (вне ТЗ)

    const resourceMap = {water: {state: stateWater, set: setWater},
        beans: {state: stateBeans, set: setBeans},
        milk: {state: stateMilk, set: setMilk}};

    // набудущее
    function startBrewing(recipe){
        const message = [];
        Object.entries(recipe).forEach(([ingredient, value]) => {
            console.log(ingredient, resourceMap[ingredient].state, value);
            if (resourceMap[ingredient].state < value) {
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
        let cleanupTimer;
        switch(stateStatus){
            case 'ready':
                const timer1 = setTimeout(() => {
                    setStatus('idle');
                }, 5000);
                cleanupTimer = timer1;
                break;
            case 'brewing':
                const timer2 = setTimeout(() => {
                    setStatus('ready');
                    Object.entries(COFFEE_RECIPE[stateCoffeeType]).forEach(([ingredient, value]) => {
                        resourceMap[ingredient].set(resourceMap[ingredient].state - value);
                    });
                }, 3000);
                cleanupTimer = timer2;
                break;
            case 'error':
                console.log(stateMessage);
                break;
            default:
                return;
        }
        return () => {
            if (cleanupTimer){
                clearTimeout(cleanupTimer);
            }
        }
    }, [stateStatus]);


    return(
        <>
            <div>
                <h1>Coffee</h1>
            </div>
            <div>
                <div onClick={() => setCoffeType('espresso')}>
                    ☕Espresso
                </div>
                <div onClick={() => setCoffeType('latte')}>
                    🥛latte
                </div>
                <div>
                    {stateStatus}
                </div>
            </div>
            <div >
                <div>
                    <div className='contener-progressbar'>
                        <div className='display-progressbar' style={{width: `${stateWater/initState.water*100}%`, transition: 'width 2.0s ease-in-out 0.5s'}}>
                            Вода: {stateWater}
                        </div>
                    </div>
                    <div className='contener-progressbar'>
                        <div className='display-progressbar' style={{width: `${stateBeans/initState.beans*100}%`, transition: 'width 0.5s ease-in-out'}}>
                            Зерна: {stateBeans}
                        </div>
                    </div>
                    <div className='contener-progressbar'>
                        <div className='display-progressbar' style={{width: `${stateMilk/initState.milk*100}%`, transition: 'width 0.5s ease-in-out'}}>
                            Молоко: {stateMilk}
                        </div>
                    </div>
                    <div className="display-text">
                        {stateMessage ? stateMessage : 'Готов к приготовлению кофе'}
                    </div>
                </div>
                <div>
                    <button onClick = {() => startBrewing(COFFEE_RECIPE[stateCoffeeType])}>старт</button>
                    <button onClick = {() => setWater(initState.water)}>добавить воды</button>
                    <button onClick = {() => setBeans(initState.beans)}>добавить кофе</button>
                    <button onClick = {() => setMilk(initState.milk)}>добавить молока</button>
                </div>
            </div>
        </>
    );
};