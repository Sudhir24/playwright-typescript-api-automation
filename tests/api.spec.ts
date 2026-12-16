import {test, expect} from '@playwright/test';
import { request } from 'node:http';
import { title } from 'node:process';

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

    //Verify total number of products and print id and description of all products
    test('Total products and details', async({request}) => {
        const responseProductSearch = await request.get('products/search')
        expect(responseProductSearch.ok()).toBeTruthy()

        //parse the json response
        const dataJSON = await responseProductSearch.json()

        //verify the product count
        console.log(`Total products: ${dataJSON.total}`)
        console.log(`Product returned in this response: ${dataJSON.products.length}`)

        //Loop for product id and description
        for(const productDetail of dataJSON.products){
            console.log(`Product ID: ${productDetail.id} | Description: ${productDetail.description}`)
        }
    })

    //Post request
    test('Post request_Adding a product', async({request})=>{
        const payloadData = {
            title:'Playwright Automation Post API',
            description:'Post API playwright description',
            price:999,
            category:'Technical',
            discountPercentage: 9.9,
            rating:5,
            brand:'Tech QA'
        }
        
        const postPayloadRequest = await request.post('/products/add', {
            data:payloadData,
        })
        //verifying status code for post
        expect(postPayloadRequest.status()).toBe(201)
        expect(postPayloadRequest.ok()).toBeTruthy()

        //Parse the JSON response
        const postJSONresponse = await postPayloadRequest.json()
        console.log('JSON response after post: ', postJSONresponse)
        
        //validating that server generated a new ID and other details
        expect(postJSONresponse.id).toBeDefined() //to check new ID generated or not
        expect(postJSONresponse.title).toBe(payloadData.title)
        expect(postJSONresponse.description).toBe(payloadData.description)
    })

    test('PATCH - patch for price', async({request})=>{
        //field need to update
        const patchPayload = {
            price: 100,
        }

        //Sending patch request for newly added product i.e. 195
        const patchResponse = await request.patch('products/1', {
            data: patchPayload
        })

        //Verify HTTP server code
        expect(patchResponse.status()).toBe(200)
        expect(patchResponse.ok()).toBeTruthy()

        //Parse JSON response
        const responsePatchJSON = await patchResponse.json()
        console.log('Patch JSON response: ', responsePatchJSON)

        //validating price
        expect(responsePatchJSON.id).toBe(1)
        expect(responsePatchJSON.price).toBe(patchPayload.price)
    })

    //Deleting the product 1
    test('delete the product 1', async({request})=> {
        //Delete request for product id 1 - note: No payload is needed for deletion
        const deleteRequestResponse = await request.delete('products/1')

        //verifying status code: 200
        expect(deleteRequestResponse.status()).toBe(200)
        //verifying deletion response ok
        expect(deleteRequestResponse.ok()).toBeTruthy()

        //Parse JSON response - covert raw response into object
        const deleteJSONResponseBody = await deleteRequestResponse.json()
        console.log('Delete response body: ', deleteJSONResponseBody)

        //validating deletion confirmation
        expect(deleteJSONResponseBody.id).toBe(1)
        expect(deleteJSONResponseBody.isDeleted).toBe(true)
        expect(deleteJSONResponseBody.deletedOn).toBeDefined()
    })