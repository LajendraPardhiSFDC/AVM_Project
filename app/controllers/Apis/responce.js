exports.responce = (x, e) => {
    var output = {};
    if (x == 404) {
        output.status = "error";
        output.data = null;
        output.message = "Not authorized";
    } else if (x == 405) {
        output.status = "error";
        output.data = null;
        output.message = "Token not found";
    }

    else if (x == null) {
        output.status = "error";
        output.data = null;
        output.message = e;
        // .error;
        // .errors[0].message;
    } else if (x == false) {
        output.status = "error";
        output.data = null;
        output.message = "No Data found.";
    }
    else {
        output.status = "success";
        output.message = "null";
        output.data = x;
    }
    return output;
};