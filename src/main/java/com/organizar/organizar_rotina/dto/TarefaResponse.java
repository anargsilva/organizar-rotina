package com.organizar.organizar_rotina.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.organizar.organizar_rotina.entity.Categoria;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

//Representa o que sai da API.
public class TarefaResponse {
    private Long id;
    private String titulo;
    private String descricao;
    private LocalDateTime dataCriacao;
    private Boolean concluida;
    private Categoria categoria;
    private LocalDate dataTarefa;
    @JsonFormat(pattern = "HH:mm")
    private LocalTime horarioPlanejado;

    public TarefaResponse(Long id, String titulo, String descricao,
                          LocalDateTime dataCriacao, Boolean concluida,
                          Categoria categoria, LocalDate dataTarefa, LocalTime horarioPlanejado) {
        this.id = id;
        this.titulo = titulo;
        this.descricao = descricao;
        this.dataCriacao = dataCriacao;
        this.concluida = concluida;
        this.categoria = categoria;
        this.dataTarefa = dataTarefa;
        this.horarioPlanejado = horarioPlanejado;
    }

    public Long getId() {
        return id;
    }

    public String getTitulo() {
        return titulo;
    }

    public String getDescricao() {
        return descricao;
    }

    public LocalDateTime getDataCriacao() {
        return dataCriacao;
    }

    public Boolean getConcluida() {
        return concluida;
    }

    public Categoria getCategoria() {
        return categoria;
    }

    public LocalDate getDataTarefa() {
        return dataTarefa;
    }

    public LocalTime getHorarioPlanejado() {
        return horarioPlanejado;
    }
}


