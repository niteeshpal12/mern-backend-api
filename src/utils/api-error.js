class ApiError extends Error{
    constructor(message="something went wrong",statusCode,error=[],stack=""){
        super(message);
        this.statusCode=statusCode;
        this.success=false;
        this.data=null;
        this.error=error;
        if(stack){
            this.stack=stack;

        }
        else{
            Error.captureStackTrace(this,this.constructor);
        }
        
    }
}
export{ApiError};
