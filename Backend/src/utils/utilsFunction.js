function creatResult(error, data) {

    if (result) {
        response.send(result)
    }
    else {
        response.send(error);
    }

}

function creatSuccess(data) {
    return { status: 'Success', data }
}


function creatError(error) {
    return { status: 'error', error }
}

module.exports = {
    creatResult,
    creatError,
    creatSuccess,
}