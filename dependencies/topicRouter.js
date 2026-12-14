const routes = {}

/**
 * @callback routerFunction
 * @param {string} param Some description
 * @param {JSON} body Some description
 * @returns {Promise<JSON>}
 */
/**
 * Adds a route that corresponds to the passed functionCallback. 
 * When the same url is passed to urlToFunction, the functionCallback
 * is called, which acts like an endpoint function. It returns 
 * an HTTP-like response with status code, body, and optionally a message. 
 * Think of it like an express Router.
 * @param {String} url The URL that leads the the endpoint
 * @param {routerFunction} callback Asynchronous callback that takes a parameter and body as parameters, and returns JSON
 */
async function addRoute(url, callback) {
    if(routes[url]) {
        console.log("WARNING: Overwriting existing endpoint function!")
    }
    routes[url] = callback
}

/**
 * 
 * @param {String} url 
 * @param {String} param 
 * @param {JSON} body 
 * @returns {Promise<JSON>} 
 */
async function urlToFunction(url, param, body) {
    const callback = routes[url]
    if(!callback) {
        console.log("No route for " + url)
        return {
            status: 404,
            message: "Resource not found",
            body: null
        }
    }
    else {
        return await callback(param, body)
    }
}

module.exports = {addRoute, urlToFunction}
