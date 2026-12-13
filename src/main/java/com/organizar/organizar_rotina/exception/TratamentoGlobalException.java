package com.organizar.organizar_rotina.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice //Essa classe vai observar os erros que acontecem nos controllers
public class TratamentoGlobalException {

    @ExceptionHandler(MethodArgumentNotValidException.class)//Quando acontecer um erro de validação, execute este método.
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErroResposta tratarErroValidacao(MethodArgumentNotValidException ex){
        String mensagem = ex.getBindingResult()
                .getFieldError()
                .getDefaultMessage();

        return new ErroResposta(mensagem);
    }

}
