package com.organizar.organizar_rotina.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.organizar.organizar_rotina.entity.Categoria;
import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;
import java.time.LocalTime;

//Representa o que entra na API.
public class TarefaRequest {
    @NotBlank(message = "O  título é obrigatório")
    private  String titulo;

    private  String descricao;

    private Categoria categoria;

    private LocalDate dataTarefa;

    @JsonFormat(pattern = "HH:mm")
    private LocalTime horarioPlanejado;

    public String getTitulo(){
        return titulo;
    }

    public void setTitulo(String titulo){
        this.titulo = titulo;
    }

    public String getDescricao(){
        return descricao;
    }

    public void setDescricao(String descricao){
        this.descricao = descricao;
    }

    public Categoria getCategoria(){
        return categoria;
    }

    public void setCategoria(Categoria categoria){
        this.categoria = categoria;
    }

    public LocalDate getDataTarefa() {
        return dataTarefa;
    }

    public void setDataTarefa(LocalDate dataTarefa) {
        this.dataTarefa = dataTarefa;
    }

    public LocalTime getHorarioPlanejado() {
        return horarioPlanejado;
    }

    public void setHorarioPlanejado(LocalTime horarioPlanejado) {
        this.horarioPlanejado = horarioPlanejado;
    }
}
