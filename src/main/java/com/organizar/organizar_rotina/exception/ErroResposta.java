package com.organizar.organizar_rotina.exception;

public class ErroResposta {
    private String erro;

    public ErroResposta(String erro){
        this.erro = erro;
    }

    public String getErro(){
        return erro;
    }
}
