
package com.organizar.organizar_rotina.service;

import com.organizar.organizar_rotina.dto.TarefaRequest;
import com.organizar.organizar_rotina.dto.TarefaResponse;
import com.organizar.organizar_rotina.entity.Categoria;
import com.organizar.organizar_rotina.entity.Tarefa;
import com.organizar.organizar_rotina.entity.Usuario;
import com.organizar.organizar_rotina.repository.TarefaRepository;
import com.organizar.organizar_rotina.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class TarefaService {

    private final TarefaRepository tarefaRepository;
    private final UsuarioRepository usuarioRepository;

    public TarefaService(
            TarefaRepository tarefaRepository,
            UsuarioRepository usuarioRepository) {
        this.tarefaRepository = tarefaRepository;
        this.usuarioRepository = usuarioRepository;
    }

    private Usuario buscarUsuario(String email) {
        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Usuário não autenticado."));
    }

    private Tarefa buscarTarefa(Long id, Long usuarioId) {
        return tarefaRepository.findByIdAndUsuario_Id(id, usuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Tarefa não encontrada."));
    }

    private TarefaResponse converter(Tarefa tarefa) {
        return new TarefaResponse(
                tarefa.getId(),
                tarefa.getTitulo(),
                tarefa.getDescricao(),
                tarefa.getDataCriacao(),
                tarefa.getConcluida(),
                tarefa.getCategoria(),
                tarefa.getDataTarefa(),
                tarefa.getHorarioPlanejado()
        );
    }

    public TarefaResponse criar(TarefaRequest dados, String email) {

        Usuario usuario = buscarUsuario(email);

        Tarefa tarefa = new Tarefa();
        tarefa.setTitulo(dados.getTitulo());
        tarefa.setDescricao(dados.getDescricao());
        tarefa.setDataCriacao(LocalDateTime.now());
        tarefa.setConcluida(false);
        tarefa.setCategoria(dados.getCategoria());
        tarefa.setDataTarefa(dados.getDataTarefa());
        tarefa.setHorarioPlanejado(dados.getHorarioPlanejado());
        tarefa.setUsuario(usuario);

        return converter(tarefaRepository.save(tarefa));
    }

    public List<TarefaResponse> listar(String email) {
        Usuario usuario = buscarUsuario(email);

        return tarefaRepository.findByUsuario_Id(usuario.getId())
                .stream()
                .map(this::converter)
                .toList();
    }

    public Optional<TarefaResponse> buscarPorId(Long id, String email) {
        Usuario usuario = buscarUsuario(email);

        return tarefaRepository.findByIdAndUsuario_Id(id, usuario.getId())
                .map(this::converter);
    }

    public TarefaResponse atualizar(Long id, TarefaRequest dados, String email) {
        Usuario usuario = buscarUsuario(email);
        Tarefa tarefa = buscarTarefa(id, usuario.getId());

        tarefa.setTitulo(dados.getTitulo());
        tarefa.setDescricao(dados.getDescricao());
        tarefa.setCategoria(dados.getCategoria());
        tarefa.setDataTarefa(dados.getDataTarefa());
        tarefa.setHorarioPlanejado(dados.getHorarioPlanejado());

        return converter(tarefaRepository.save(tarefa));
    }

    public TarefaResponse concluir(Long id, String email) {
        Usuario usuario = buscarUsuario(email);
        Tarefa tarefa = buscarTarefa(id, usuario.getId());

        tarefa.setConcluida(true);

        return converter(tarefaRepository.save(tarefa));
    }

    public TarefaResponse desconcluir(Long id, String email) {
        Usuario usuario = buscarUsuario(email);
        Tarefa tarefa = buscarTarefa(id, usuario.getId());

        tarefa.setConcluida(false);

        return converter(tarefaRepository.save(tarefa));
    }

    public List<TarefaResponse> listarConcluidas(String email) {
        Usuario usuario = buscarUsuario(email);

        return tarefaRepository.findByUsuario_IdAndConcluidaTrue(usuario.getId())
                .stream()
                .map(this::converter)
                .toList();
    }

    public List<TarefaResponse> listarPendentes(String email) {
        Usuario usuario = buscarUsuario(email);

        return tarefaRepository.findByUsuario_IdAndConcluidaFalse(usuario.getId())
                .stream()
                .map(this::converter)
                .toList();
    }

    public List<TarefaResponse> listarPorCategoria(Categoria categoria, String email) {
        Usuario usuario = buscarUsuario(email);

        return tarefaRepository.findByUsuario_IdAndCategoria(usuario.getId(), categoria)
                .stream()
                .map(this::converter)
                .toList();
    }

    public void excluir(Long id, String email) {
        Usuario usuario = buscarUsuario(email);
        Tarefa tarefa = buscarTarefa(id, usuario.getId());

        tarefaRepository.delete(tarefa);
    }
}
