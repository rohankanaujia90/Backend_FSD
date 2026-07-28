//java script
//function: block of code
//syntax
//function fname(){
//block of code
//}
//function calling

function sayHello(a, b){
    console.log("Hello, World!");
    console.log(arguments);
    return a + b;
}

console.log(sayHello(5, 10));

//Arrow Function
//() => {}
    const sayHelloArrow = (a, b) => {
        console.log("Hello, World!");
        return a + b;
    }

console.log(sayHelloArrow(5, 10));