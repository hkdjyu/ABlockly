// variable_manager.js

// 1. 動態注入 Modal 的 HTML 和 CSS 到頁面中
// 這樣您就不需要手動去修改 index.html
function injectVariableModal() {
  if (document.getElementById('var-modal-container')) return;

  const modalHTML = `
    <style>
      #var-modal-container {
        display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.5); z-index: 1000; justify-content: center; align-items: center;
      }
      .var-modal {
        background: white; padding: 20px; border-radius: 8px; width: 320px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15); font-family: sans-serif;
      }
      .var-modal h3 { margin-top: 0; color: #333; }
      .var-modal label { font-size: 14px; color: #666; display: block; margin-bottom: 5px; }
      .var-modal select, .var-modal input {
        width: 100%; padding: 8px; margin-bottom: 15px; box-sizing: border-box;
        border: 1px solid #ccc; border-radius: 4px; font-size: 14px;
      }
      .var-modal .btn-group { display: flex; justify-content: flex-end; gap: 10px; }
      .var-modal button { padding: 8px 16px; cursor: pointer; border: none; border-radius: 4px; font-weight: bold; }
      .var-modal .btn-cancel { background: #e0e0e0; color: #333; }
      .var-modal .btn-confirm { background: #4CAF50; color: white; }
      .var-modal .btn-danger { background: #f44336; color: white; }
      #var-rename-input-container { display: none; }
    </style>
    <div id="var-modal-container">
      <div class="var-modal">
        <h3 id="var-modal-title">選擇變數</h3>
        
        <label>請選擇要操作的變數：</label>
        <select id="var-select"></select>
        
        <div id="var-rename-input-container">
          <label>請輸入新名稱：</label>
          <input type="text" id="var-new-name" placeholder="例如: myNewVar">
        </div>
        
        <div class="btn-group">
          <button class="btn-cancel" onclick="closeVarModal()">取消</button>
          <button class="btn-confirm" id="var-modal-confirm">確認</button>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// 2. Modal 狀態與控制邏輯
let currentAction = '';
let currentWorkspace = null;

// 關閉 Modal
window.closeVarModal = function() {
  document.getElementById('var-modal-container').style.display = 'none';
};

// 打開 Modal 並載入變數
function openVarModal(action, type, workspace) {
  currentAction = action;
  currentWorkspace = workspace;

  const vars = workspace.getVariablesOfType(type);
  
  // 檢查是否沒有變數
  if (vars.length === 0) {
    alert(`目前沒有任何 ${type} 變數可以${action === 'DELETE' ? '刪除' : '重新命名'}。`);
    return;
  }

  // 清空並填入下拉選單
  const selectEl = document.getElementById('var-select');
  selectEl.innerHTML = '';
  vars.forEach(v => {
    const option = document.createElement('option');
    option.value = v.getId();
    option.textContent = v.name;
    selectEl.appendChild(option);
  });

  const titleEl = document.getElementById('var-modal-title');
  const renameContainer = document.getElementById('var-rename-input-container');
  const confirmBtn = document.getElementById('var-modal-confirm');

  // 根據動作 (重新命名 / 刪除) 切換 UI 樣式
  if (action === 'RENAME') {
    titleEl.textContent = `✎ 重新命名 ${type} 變數`;
    renameContainer.style.display = 'block';
    document.getElementById('var-new-name').value = '';
    confirmBtn.className = 'btn-confirm';
    confirmBtn.textContent = '重新命名';
  } else if (action === 'DELETE') {
    titleEl.textContent = `❌ 刪除 ${type} 變數`;
    renameContainer.style.display = 'none';
    confirmBtn.className = 'btn-danger';
    confirmBtn.textContent = '刪除';
  }

  confirmBtn.onclick = handleModalConfirm;
  document.getElementById('var-modal-container').style.display = 'flex';
}

// 處理 Modal 的確認按鈕邏輯
function handleModalConfirm() {
  const selectEl = document.getElementById('var-select');
  const selectedId = selectEl.value;
  if (!selectedId) return;

  if (currentAction === 'DELETE') {
    currentWorkspace.deleteVariableById(selectedId);
  } else if (currentAction === 'RENAME') {
    const newName = document.getElementById('var-new-name').value.trim();
    if (!newName) {
      alert('名稱不能為空！');
      return;
    }
    currentWorkspace.renameVariableById(selectedId, newName);
  }
  closeVarModal();
}

// ===================================================================
// 3. 註冊所有工具箱按鈕的回呼函式 (Callbacks)
// ===================================================================
function registerVariableCallbacks(workspace) {
  // 確保 Modal 的 UI 已經注入到網頁中
  injectVariableModal();

  // --- (1) 建立變數 ---
  workspace.registerButtonCallback('CREATE_INT_VAR', function(btn) {
    Blockly.Variables.createVariableButtonHandler(btn.getTargetWorkspace(), null, 'int');
  });
  workspace.registerButtonCallback('CREATE_FLOAT_VAR', function(btn) {
    Blockly.Variables.createVariableButtonHandler(btn.getTargetWorkspace(), null, 'float');
  });
  workspace.registerButtonCallback('CREATE_STRING_VAR', function(btn) {
    Blockly.Variables.createVariableButtonHandler(btn.getTargetWorkspace(), null, 'String');
  });

  // --- (2) 重新命名變數 ---
  workspace.registerButtonCallback('RENAME_INT_VAR', function(btn) {
    openVarModal('RENAME', 'int', btn.getTargetWorkspace());
  });
  workspace.registerButtonCallback('RENAME_FLOAT_VAR', function(btn) {
    openVarModal('RENAME', 'float', btn.getTargetWorkspace());
  });
  workspace.registerButtonCallback('RENAME_STRING_VAR', function(btn) {
    openVarModal('RENAME', 'String', btn.getTargetWorkspace());
  });

  // --- (3) 刪除變數 ---
  workspace.registerButtonCallback('DELETE_INT_VAR', function(btn) {
    openVarModal('DELETE', 'int', btn.getTargetWorkspace());
  });
  workspace.registerButtonCallback('DELETE_FLOAT_VAR', function(btn) {
    openVarModal('DELETE', 'float', btn.getTargetWorkspace());
  });
  workspace.registerButtonCallback('DELETE_STRING_VAR', function(btn) {
    openVarModal('DELETE', 'String', btn.getTargetWorkspace());
  });
}