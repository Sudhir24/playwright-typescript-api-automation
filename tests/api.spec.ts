import {test, expect} from '@playwright/test';
import { request } from 'node:http';

test('simpleGetTest', async({request}) => {
    //Send the GET request 
    const responseGETproduct1 = await request.get('/products/1')

    //Check the HTTP status code
    expect(responseGETproduct1.status()).toBe(200)
    console.log('Response Status: ' +responseGETproduct1.status())
    console.log(await responseGETproduct1.text())
    expect(responseGETproduct1.ok()).toBeTruthy()

    //Other product
    const responseGETProduct2 = await request.get('/products/2')
    console.log('Response product 2: ' +responseGETProduct2.status())
    console.log(await responseGETProduct2.text())
    expect(responseGETProduct2.status()).toBe(200)
    expect(responseGETProduct2.ok()).toBeTruthy()

    //extracting the JSON data from the response for product 1 and 2
    console.log('****Extracting JSON data from the response for product 1 and 2****')
    const responseBodyJSONProduct1 = await responseGETproduct1.json()
    console.log('JSON product 1: ', responseBodyJSONProduct1)

    //Validating specific fields in the JSON response.
    console.log('JSON id:', responseBodyJSONProduct1.id)
    expect(responseBodyJSONProduct1.id).toBe(1)
    console.log('JSON product 1 title: ', responseBodyJSONProduct1.title)
    expect(responseBodyJSONProduct1.title).toBe('Essence Mascara Lash Princess')
    expect(typeof responseBodyJSONProduct1.price).toBe('number')
})

//Other test - request with query parameters
test('Request_with_Query_Param', async({request})=> {
        const queryParamRequest = await request.get('/products/search/', {
            params: {
                q: 'Eyeshadow',
                limit: 5,
            }
        });
        expect(queryParamRequest.status()).toBe(200)

        //parse json response
        const querySearchJSONbody = await queryParamRequest.json()
        console.log('Total matching products: ', querySearchJSONbody.total)

        //Looping through each item in the array
        for(const product of querySearchJSONbody.products){
            console.log(`ID: ${product.id} | Title: ${product.title}`)
            expect(product).toHaveProperty('price')
        }
    });

    